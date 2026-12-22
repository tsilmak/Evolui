package com.evolui.post;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.security.CurrentUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/posts")
public class PostController {

	private final PostService posts;
	private final PostQueries queries;

	PostController(PostService posts, PostQueries queries) {
		this.posts = posts;
		this.queries = queries;
	}

	@GetMapping
	List<PostResponse> feed(@CurrentUser UUID userId, @RequestParam(defaultValue = "amigos") String feed,
		@RequestParam(defaultValue = "0") int offset, @RequestParam(defaultValue = "20") int size) {
		return queries.feed(userId, Feed.parse(feed), Math.max(offset, 0), Math.clamp(size, 1, 50));
	}

	@GetMapping("/{id}")
	PostResponse get(@CurrentUser UUID userId, @PathVariable UUID id) {
		return posts.get(userId, id);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@CurrentUser UUID userId, @PathVariable UUID id) {
		posts.delete(userId, id);
	}

	@PostMapping("/{id}/like")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void like(@CurrentUser UUID userId, @PathVariable UUID id) {
		posts.like(userId, id);
	}

	@DeleteMapping("/{id}/like")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void unlike(@CurrentUser UUID userId, @PathVariable UUID id) {
		posts.unlike(userId, id);
	}

	@GetMapping("/{id}/comments")
	List<CommentResponse> comments(@CurrentUser UUID userId, @PathVariable UUID id) {
		return posts.comments(userId, id);
	}

	@PostMapping("/{id}/comments")
	@ResponseStatus(HttpStatus.CREATED)
	CommentResponse comment(@CurrentUser UUID userId, @PathVariable UUID id,
		@Valid @RequestBody PostRequests.NewComment request) {
		return posts.comment(userId, id, request);
	}

	@DeleteMapping("/{id}/comments/{commentId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void deleteComment(@CurrentUser UUID userId, @PathVariable UUID id, @PathVariable UUID commentId) {
		posts.deleteComment(userId, id, commentId);
	}

}
