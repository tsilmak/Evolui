package com.evolui.user;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.post.PostQueries;
import com.evolui.post.PostResponse;
import com.evolui.security.CurrentUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/users")
public class UserController {

	private final UserService users;
	private final PostQueries posts;

	UserController(UserService users, PostQueries posts) {
		this.users = users;
		this.posts = posts;
	}

	@GetMapping
	List<ProfileResponse> search(@CurrentUser UUID userId, @RequestParam(defaultValue = "") String q,
		@RequestParam(defaultValue = "20") int limit) {
		return users.search(userId, q, Math.clamp(limit, 1, 50));
	}

	@GetMapping("/me")
	UserResponse me(@CurrentUser UUID userId) {
		return users.me(userId);
	}

	@PutMapping("/me")
	UserResponse updateMe(@CurrentUser UUID userId, @Valid @RequestBody UserRequests.UpdateProfile request) {
		return users.updateMe(userId, request);
	}

	@DeleteMapping("/me")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void deleteMe(@CurrentUser UUID userId, @Valid @RequestBody UserRequests.DeleteAccount request) {
		users.deleteMe(userId, request.password());
	}

	@GetMapping("/me/follow-requests")
	List<ProfileResponse> followRequests(@CurrentUser UUID userId) {
		return users.followRequests(userId);
	}

	@PostMapping("/me/follow-requests/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void acceptFollowRequest(@CurrentUser UUID userId, @PathVariable UUID id) {
		users.acceptFollowRequest(userId, id);
	}

	@DeleteMapping("/me/follow-requests/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void declineFollowRequest(@CurrentUser UUID userId, @PathVariable UUID id) {
		users.declineFollowRequest(userId, id);
	}

	@GetMapping("/{id}")
	ProfileResponse profile(@CurrentUser UUID userId, @PathVariable UUID id) {
		return users.profile(userId, id);
	}

	@GetMapping("/{id}/stats")
	UserStats stats(@PathVariable UUID id) {
		return users.stats(id);
	}

	@GetMapping("/{id}/posts")
	List<PostResponse> posts(@CurrentUser UUID userId, @PathVariable UUID id, @RequestParam(defaultValue = "0") int page,
		@RequestParam(defaultValue = "30") int size) {
		return posts.byAuthor(userId, id, Math.max(page, 0), Math.clamp(size, 1, 50));
	}

	@GetMapping("/{id}/{list:followers|following}")
	List<ProfileResponse> connections(@CurrentUser UUID userId, @PathVariable UUID id, @PathVariable String list,
		@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "30") int size) {
		return users.connections(userId, id, list.equals("followers"), Math.max(page, 0), Math.clamp(size, 1, 50));
	}

	@PostMapping("/{id}/follow")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void follow(@CurrentUser UUID userId, @PathVariable UUID id) {
		users.follow(userId, id);
	}

	@DeleteMapping("/{id}/follow")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void unfollow(@CurrentUser UUID userId, @PathVariable UUID id) {
		users.unfollow(userId, id);
	}

}
