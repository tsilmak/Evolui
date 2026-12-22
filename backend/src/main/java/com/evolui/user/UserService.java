package com.evolui.user;

import java.util.List;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.error.BadRequestException;
import com.evolui.error.ForbiddenException;
import com.evolui.error.NotFoundException;
import com.evolui.upload.UploadFiles;

@Service
public class UserService {

	private final UserRepository users;
	private final UserQueries queries;
	private final UploadFiles uploads;
	private final PasswordEncoder passwordEncoder;

	UserService(UserRepository users, UserQueries queries, UploadFiles uploads, PasswordEncoder passwordEncoder) {
		this.users = users;
		this.queries = queries;
		this.uploads = uploads;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional(readOnly = true)
	public List<ProfileResponse> search(UUID viewerId, String query, int limit) {
		var trimmed = query.strip();
		return trimmed.isEmpty() ? List.of() : queries.search(viewerId, trimmed, limit);
	}

	@Transactional(readOnly = true)
	public UserResponse me(UUID userId) {
		return UserResponse.from(find(userId));
	}

	@Transactional
	public UserResponse updateMe(UUID userId, UserRequests.UpdateProfile request) {
		var user = find(userId);
		var oldAvatarUrl = user.getAvatarUrl();
		if (request.avatarUrl() != null && !request.avatarUrl().equals(oldAvatarUrl)) {
			uploads.checkOwnedBy(userId, List.of(request.avatarUrl()));
		}
		var wasPrivate = user.isPrivateAccount();
		user.updateProfile(request.displayName().strip(), request.avatarUrl(), request.privateAccount());
		users.flush();
		if (wasPrivate && !request.privateAccount()) {
			users.acceptAllFollowRequests(userId);
			users.deleteAllFollowRequests(userId);
		}
		if (oldAvatarUrl != null && !oldAvatarUrl.equals(request.avatarUrl())) {
			uploads.deleteIfUnused(List.of(oldAvatarUrl));
		}
		return UserResponse.from(user);
	}

	@Transactional
	public void deleteMe(UUID userId, String password) {
		var user = find(userId);
		if (!passwordEncoder.matches(password, user.getPasswordHash())) {
			throw new BadRequestException("A password está errada");
		}

		var fileUrls = uploads.urlsOf(userId);
		users.delete(user);
		users.flush();
		uploads.deleteIfUnused(fileUrls);
	}

	@Transactional(readOnly = true)
	public ProfileResponse profile(UUID viewerId, UUID userId) {
		return queries.find(viewerId, userId).orElseThrow(UserService::userNotFound);
	}

	@Transactional(readOnly = true)
	public List<ProfileResponse> connections(UUID viewerId, UUID userId, boolean followers, int offset, int size) {
		var user = find(userId);
		if (user.isPrivateAccount() && !viewerId.equals(userId) && !users.isFollowing(viewerId, userId)) {
			throw new ForbiddenException("Esta conta é privada");
		}
		return queries.connections(viewerId, userId, followers, offset, size);
	}

	@Transactional(readOnly = true)
	public UserStats stats(UUID userId) {
		if (!users.existsById(userId)) {
			throw userNotFound();
		}
		return queries.stats(userId);
	}

	@Transactional
	public ProfileResponse follow(UUID userId, UUID targetId) {
		if (userId.equals(targetId)) {
			throw new BadRequestException("Não te podes seguir a ti próprio");
		}
		var target = find(targetId);
		if (target.isPrivateAccount() && !users.isFollowing(userId, targetId)) {
			users.requestFollow(userId, targetId);
		} else {
			users.follow(userId, targetId);
		}
		return profile(userId, targetId);
	}

	@Transactional
	public ProfileResponse unfollow(UUID userId, UUID targetId) {
		users.unfollow(userId, targetId);
		users.deleteFollowRequest(userId, targetId);
		return profile(userId, targetId);
	}

	@Transactional(readOnly = true)
	public List<ProfileResponse> followRequests(UUID userId) {
		return queries.followRequests(userId);
	}

	@Transactional
	public void acceptFollowRequest(UUID userId, UUID requesterId) {
		if (users.deleteFollowRequest(requesterId, userId) == 0) {
			throw new NotFoundException("Pedido não encontrado");
		}
		users.follow(requesterId, userId);
	}

	@Transactional
	public void declineFollowRequest(UUID userId, UUID requesterId) {
		users.deleteFollowRequest(requesterId, userId);
	}

	private User find(UUID userId) {
		return users.findById(userId).orElseThrow(UserService::userNotFound);
	}

	private static NotFoundException userNotFound() {
		return new NotFoundException("Utilizador não encontrado");
	}

}
