package com.evolui.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class UserRequests {

	private UserRequests() {
	}

	public record UpdateProfile(
		@NotBlank @Size(max = 60) String displayName,
		@Size(max = 100) @Pattern(regexp = "^/uploads/[\\w.-]+$") String avatarUrl,
		boolean privateAccount) {
	}

	public record DeleteAccount(@NotBlank String password) {
	}

}
