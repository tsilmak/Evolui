package com.evolui.post;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.evolui.error.ForbiddenException;
import com.evolui.error.NotFoundException;
import com.evolui.upload.UploadFiles;

@Service
public class PostService {

	private final PostRepository posts;
	private final CommentRepository comments;
	private final PostQueries queries;
	private final UploadFiles uploads;

	PostService(PostRepository posts, CommentRepository comments, PostQueries queries, UploadFiles uploads) {
		this.posts = posts;
		this.comments = comments;
		this.queries = queries;
		this.uploads = uploads;
	}

	@Transactional(readOnly = true)
	public PostResponse get(UUID userId, UUID postId) {
		return queries.find(userId, postId).orElseThrow(PostService::postNotFound);
	}

	@Transactional
	public PostResponse shareWorkout(UUID userId, UUID workoutId, PostRequests.WorkoutShare request) {
		uploads.checkOwnedBy(userId, request.images().stream().map(PostRequests.Image::uri).toList());
		var post = posts.saveAndFlush(new Post(userId, request.title().trim(), blankToNull(request.caption()),
			request.sharedWithGym(), workoutId, toImages(request.images())));
		return get(userId, post.getId());
	}

	@Transactional
	public void delete(UUID userId, UUID postId) {
		var post = posts.findById(postId).orElseThrow(PostService::postNotFound);
		if (!post.getAuthorId().equals(userId)) {
			throw new ForbiddenException("Só podes apagar os teus posts");
		}
		var imageUrls = post.getImages().stream().map(PostImage::url).toList();
		posts.delete(post);
		posts.flush();
		uploads.deleteIfUnused(imageUrls);
	}

	@Transactional
	public void like(UUID userId, UUID postId) {
		checkCanSee(userId, postId);
		posts.like(postId, userId);
	}

	@Transactional
	public void unlike(UUID userId, UUID postId) {
		posts.unlike(postId, userId);
	}

	@Transactional(readOnly = true)
	public List<CommentResponse> comments(UUID userId, UUID postId) {
		checkCanSee(userId, postId);
		return queries.comments(postId);
	}

	@Transactional
	public CommentResponse comment(UUID userId, UUID postId, PostRequests.NewComment request) {
		checkCanSee(userId, postId);
		var comment = comments.saveAndFlush(new Comment(postId, userId, request.text().trim()));
		return queries.findComment(comment.getId()).orElseThrow();
	}

	@Transactional
	public void deleteComment(UUID userId, UUID postId, UUID commentId) {
		var comment = comments.findByIdAndPostId(commentId, postId)
			.orElseThrow(() -> new NotFoundException("Comentário não encontrado"));
		if (!comment.getAuthorId().equals(userId) && !posts.existsByIdAndAuthorId(postId, userId)) {
			throw new ForbiddenException("Só podes apagar os teus comentários ou os comentários dos teus posts");
		}
		comments.delete(comment);
	}

	private void checkCanSee(UUID userId, UUID postId) {
		if (!queries.isVisible(userId, postId)) {
			throw postNotFound();
		}
	}

	private static List<PostImage> toImages(List<PostRequests.Image> images) {
		return images.stream()
			.map(image -> new PostImage(image.uri().trim(), image.alt() == null ? "" : image.alt().trim()))
			.toList();
	}

	private static String blankToNull(String value) {
		return StringUtils.hasText(value) ? value.trim() : null;
	}

	private static NotFoundException postNotFound() {
		return new NotFoundException("Post não encontrado");
	}

}
