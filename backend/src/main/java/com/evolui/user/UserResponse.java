package com.evolui.user;

import java.util.UUID;

public record UserResponse(UUID id, String username, String email, String displayName, String avatarUrl,
	boolean privateAccount) {

	public static UserResponse from(User user) {
		return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getDisplayName(),
			user.getAvatarUrl(), user.isPrivateAccount());
	}

}
