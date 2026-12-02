package com.evolui.post;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import com.evolui.exercise.ExerciseImages;
import com.evolui.user.AuthorResponse;

@Repository
public class PostQueries {

	private static final String I_FOLLOW_AUTHOR =
		"exists (select 1 from follows f where f.follower_id = :userId and f.followee_id = p.author_id)";

	private static final String AUTHOR_FOLLOWS_ME =
		"exists (select 1 from follows f where f.follower_id = p.author_id and f.followee_id = :userId)";

	private static final String SELECT_POSTS = """
		select p.id, p.title, p.caption, p.shared_with_gym, p.created_at,
		       u.id as author_id, u.username, u.display_name, u.avatar_url,
		       (select count(*) from post_likes l where l.post_id = p.id) as like_count,
		       (select count(*) from comments c where c.post_id = p.id) as comment_count,
		       exists (select 1 from post_likes l where l.post_id = p.id and l.user_id = :userId) as liked,
		       exists (select 1 from follows f where f.follower_id = :userId and f.followee_id = p.author_id) as following
		from posts p
		join users u on u.id = p.author_id
		""";

	private static final String VISIBLE = """
		(p.author_id = :userId
		 or (p.shared_with_gym and not u.private_account)
		 or (%s and (u.private_account or %s)))
		""".formatted(I_FOLLOW_AUTHOR, AUTHOR_FOLLOWS_ME);

	private static final String SELECT_WORKOUTS = """
		select p.id as post_id, w.id, w.name,
		       extract(epoch from (w.finished_at - w.started_at))::bigint as duration_seconds,
		       count(s.id) as sets,
		       sum(s.kg * s.reps) as volume
		from posts p
		join workout_sessions w on w.id = p.workout_id
		join session_exercises e on e.session_id = w.id
		join session_sets s on s.session_exercise_id = e.id
		where p.id in (:postIds)
		group by p.id, w.id
		""";

	private static final String SELECT_EXERCISES = """
		select p.id as post_id, x.id, x.name, x.image_path, count(s.id) as sets
		from posts p
		join session_exercises e on e.session_id = p.workout_id
		join exercises x on x.id = e.exercise_id
		join session_sets s on s.session_exercise_id = e.id
		where p.id in (:postIds)
		group by p.id, e.id, x.id
		order by p.id, e.position
		""";

	private static final String SELECT_COMMENTS = """
		select c.id, c.text, c.created_at, u.id as author_id, u.username, u.display_name, u.avatar_url
		from comments c
		join users u on u.id = c.author_id
		""";

	private final JdbcClient jdbc;
	private final ExerciseImages exerciseImages;

	PostQueries(JdbcClient jdbc, ExerciseImages exerciseImages) {
		this.jdbc = jdbc;
		this.exerciseImages = exerciseImages;
	}

	public List<PostResponse> feed(UUID userId, Feed feed, int page, int size) {
		var where = switch (feed) {
			case AMIGOS -> "where (p.author_id = :userId or " + I_FOLLOW_AUTHOR + ") and " + VISIBLE;
			case GINASIO -> "where p.shared_with_gym and not u.private_account ";
		};
		var rows = jdbc.sql(SELECT_POSTS + where + "order by p.created_at desc, p.id desc limit :limit offset :offset")
			.param("userId", userId)
			.param("limit", size)
			.param("offset", (long) page * size)
			.query(PostQueries::mapPost)
			.list();
		return addImagesAndWorkouts(rows);
	}

	public List<PostResponse> byAuthor(UUID userId, UUID authorId, int page, int size) {
		var rows = jdbc.sql(SELECT_POSTS + "where p.author_id = :authorId and " + VISIBLE
			+ "order by p.created_at desc, p.id desc limit :limit offset :offset")
			.param("userId", userId)
			.param("authorId", authorId)
			.param("limit", size)
			.param("offset", (long) page * size)
			.query(PostQueries::mapPost)
			.list();
		return addImagesAndWorkouts(rows);
	}

	public Optional<PostResponse> find(UUID userId, UUID postId) {
		var rows = jdbc.sql(SELECT_POSTS + "where p.id = :postId and " + VISIBLE)
			.param("userId", userId)
			.param("postId", postId)
			.query(PostQueries::mapPost)
			.list();
		return addImagesAndWorkouts(rows).stream().findFirst();
	}

	public boolean isVisible(UUID userId, UUID postId) {
		return existsVisible(userId, "p.id", postId);
	}

	public boolean isWorkoutVisible(UUID userId, UUID workoutId) {
		return existsVisible(userId, "p.workout_id", workoutId);
	}

	public List<CommentResponse> comments(UUID postId) {
		return jdbc.sql(SELECT_COMMENTS + "where c.post_id = :postId order by c.created_at, c.id")
			.param("postId", postId)
			.query(PostQueries::mapComment)
			.list();
	}

	public Optional<CommentResponse> findComment(UUID commentId) {
		return jdbc.sql(SELECT_COMMENTS + "where c.id = :commentId")
			.param("commentId", commentId)
			.query(PostQueries::mapComment)
			.optional();
	}

	private boolean existsVisible(UUID userId, String column, UUID id) {
		return jdbc.sql("select exists (select 1 from posts p join users u on u.id = p.author_id where " + column
			+ " = :id and " + VISIBLE + ")")
			.param("userId", userId)
			.param("id", id)
			.query(Boolean.class)
			.single();
	}

	private List<PostResponse> addImagesAndWorkouts(List<PostResponse> posts) {
		if (posts.isEmpty()) {
			return posts;
		}
		var ids = posts.stream().map(PostResponse::id).toList();
		var images = images(ids);
		var workouts = workouts(ids);
		return posts.stream()
			.map(p -> p.with(images.getOrDefault(p.id(), List.of()), workouts.get(p.id())))
			.toList();
	}

	private Map<UUID, PostResponse.WorkoutSummary> workouts(Collection<UUID> postIds) {
		var exercises = exercises(postIds);
		var summaries = new HashMap<UUID, PostResponse.WorkoutSummary>();
		jdbc.sql(SELECT_WORKOUTS)
			.param("postIds", postIds)
			.query(rs -> {
				var postId = rs.getObject("post_id", UUID.class);
				summaries.put(postId, new PostResponse.WorkoutSummary(
					rs.getObject("id", UUID.class),
					rs.getString("name"),
					rs.getLong("duration_seconds"),
					rs.getBigDecimal("volume"),
					rs.getInt("sets"),
					exercises.get(postId)));
			});
		return summaries;
	}

	private Map<UUID, List<PostResponse.ExerciseSummary>> exercises(Collection<UUID> postIds) {
		var exercisesByPost = new HashMap<UUID, List<PostResponse.ExerciseSummary>>();
		jdbc.sql(SELECT_EXERCISES)
			.param("postIds", postIds)
			.query(rs -> {
				var postId = rs.getObject("post_id", UUID.class);
				var exercise = new PostResponse.ExerciseSummary(
					rs.getString("id"),
					rs.getString("name"),
					exerciseImages.imageUrl(rs.getString("image_path")),
					rs.getInt("sets"));
				exercisesByPost.computeIfAbsent(postId, id -> new ArrayList<>()).add(exercise);
			});
		return exercisesByPost;
	}

	private Map<UUID, List<PostResponse.Image>> images(Collection<UUID> postIds) {
		var imagesByPost = new HashMap<UUID, List<PostResponse.Image>>();
		jdbc.sql("select post_id, url, alt from post_images where post_id in (:postIds) order by post_id, position")
			.param("postIds", postIds)
			.query(rs -> {
				var postId = rs.getObject("post_id", UUID.class);
				var image = new PostResponse.Image(rs.getString("url"), rs.getString("alt"));
				imagesByPost.computeIfAbsent(postId, id -> new ArrayList<>()).add(image);
			});
		return imagesByPost;
	}

	private static PostResponse mapPost(ResultSet rs, int rowNum) throws SQLException {
		return new PostResponse(
			rs.getObject("id", UUID.class),
			mapAuthor(rs),
			rs.getString("title"),
			rs.getString("caption"),
			rs.getBoolean("shared_with_gym"),
			rs.getObject("created_at", OffsetDateTime.class).toInstant(),
			List.of(),
			null,
			rs.getBoolean("liked"),
			rs.getLong("like_count"),
			rs.getLong("comment_count"),
			rs.getBoolean("following"));
	}

	private static CommentResponse mapComment(ResultSet rs, int rowNum) throws SQLException {
		return new CommentResponse(rs.getObject("id", UUID.class), mapAuthor(rs), rs.getString("text"),
			rs.getObject("created_at", OffsetDateTime.class).toInstant());
	}

	private static AuthorResponse mapAuthor(ResultSet rs) throws SQLException {
		return new AuthorResponse(rs.getObject("author_id", UUID.class), rs.getString("username"),
			rs.getString("display_name"), rs.getString("avatar_url"));
	}

}
