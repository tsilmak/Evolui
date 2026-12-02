package com.evolui.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthRequests {

	private AuthRequests() {
	}

	public record Register(
		@NotBlank @Size(min = 3, max = 30) @Pattern(regexp = "^[a-zA-Z0-9._]+$") String username,
		@NotBlank @Email @Size(max = 255) String email,
		@NotBlank @Size(min = 8, max = 72) String password,
		@NotBlank @Size(max = 60) String displayName) {
	}

	public record Login(@NotBlank String login, @NotBlank String password) {
	}

	public record Refresh(@NotBlank String refreshToken) {
	}

	public record ChangePassword(@NotBlank String currentPassword, @NotBlank @Size(min = 8, max = 72) String newPassword) {
	}

}
