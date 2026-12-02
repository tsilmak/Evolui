package com.evolui.user;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class UserQueries {

	private static final String SELECT_PROFILES = """
		select u.id, u.username, u.display_name, u.avatar_url, u.private_account,
		       exists (select 1 from follows v where v.follower_id = :viewerId and v.followee_id = u.id) as following,
		       exists (select 1 from follow_requests q where q.requester_id = :viewerId and q.target_id = u.id) as requested
		from users u
		""";

	private final JdbcClient jdbc;

	UserQueries(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public List<ProfileResponse> search(UUID viewerId, String query, int limit) {
		var escaped = query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
		return jdbc.sql(SELECT_PROFILES + """
			where u.id <> :viewerId
			  and (u.username ilike :contains or u.display_name ilike :contains)
			order by (lower(u.username) = lower(:query)) desc,
			         (u.username ilike :prefix or u.display_name ilike :prefix) desc,
			         u.display_name
			limit :limit
			""")
			.param("viewerId", viewerId)
			.param("query", query)
			.param("contains", "%" + escaped + "%")
			.param("prefix", escaped + "%")
			.param("limit", limit)
			.query(UserQueries::mapProfile)
			.list();
	}

	public Optional<ProfileResponse> find(UUID viewerId, UUID userId) {
		return jdbc.sql(SELECT_PROFILES + "where u.id = :userId")
			.param("viewerId", viewerId)
			.param("userId", userId)
			.query(UserQueries::mapProfile)
			.optional();
	}

	public List<ProfileResponse> connections(UUID viewerId, UUID userId, boolean followers, int page, int size) {
		var join = followers
			? "join follows f on f.follower_id = u.id where f.followee_id = :userId"
			: "join follows f on f.followee_id = u.id where f.follower_id = :userId";
		return jdbc.sql(SELECT_PROFILES + join + " order by f.created_at desc, u.id limit :size offset :offset")
			.param("viewerId", viewerId)
			.param("userId", userId)
			.param("size", size)
			.param("offset", (long) page * size)
			.query(UserQueries::mapProfile)
			.list();
	}

	public List<ProfileResponse> followRequests(UUID userId) {
		return jdbc.sql(SELECT_PROFILES + "join follow_requests r on r.requester_id = u.id where r.target_id = :viewerId "
			+ "order by r.created_at desc")
			.param("viewerId", userId)
			.query(UserQueries::mapProfile)
			.list();
	}

	public UserStats stats(UUID userId) {
		return jdbc.sql("""
			select (select count(*) from workout_sessions where user_id = :userId) as workouts,
			       (select count(*) from follows where followee_id = :userId) as followers,
			       (select count(*) from follows where follower_id = :userId) as following
			""")
			.param("userId", userId)
			.query((rs, i) -> new UserStats(rs.getLong("workouts"), rs.getLong("followers"), rs.getLong("following")))
			.single();
	}

	private static ProfileResponse mapProfile(ResultSet rs, int row) throws SQLException {
		return new ProfileResponse(rs.getObject("id", UUID.class), rs.getString("username"),
			rs.getString("display_name"), rs.getString("avatar_url"), rs.getBoolean("private_account"),
			rs.getBoolean("following"), rs.getBoolean("requested"));
	}

}
