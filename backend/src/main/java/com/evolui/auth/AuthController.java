package com.evolui.auth;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.security.CurrentUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

	private final AuthService auth;
	private final TokenService tokens;

	AuthController(AuthService auth, TokenService tokens) {
		this.auth = auth;
		this.tokens = tokens;
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	AuthResponse register(@Valid @RequestBody AuthRequests.Register request) {
		return auth.register(request);
	}

	@PostMapping("/login")
	AuthResponse login(@Valid @RequestBody AuthRequests.Login request) {
		return auth.login(request);
	}

	@PostMapping("/refresh")
	AuthResponse refresh(@Valid @RequestBody AuthRequests.Refresh request) {
		return tokens.rotate(request.refreshToken());
	}

	@PutMapping("/password")
	AuthResponse changePassword(@CurrentUser UUID userId, @Valid @RequestBody AuthRequests.ChangePassword request) {
		return auth.changePassword(userId, request);
	}

	@PostMapping("/logout")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void logout(@Valid @RequestBody AuthRequests.Refresh request) {
		tokens.revoke(request.refreshToken());
	}

}
