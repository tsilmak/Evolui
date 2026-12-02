package com.evolui.auth;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.evolui.error.BadRequestException;
import com.evolui.error.ConflictException;
import com.evolui.error.UnauthorizedException;
import com.evolui.user.User;
import com.evolui.user.UserRepository;

@Service
public class AuthService {

	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokens;
	private final LoginAttempts attempts;

	AuthService(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokens, LoginAttempts attempts) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.tokens = tokens;
		this.attempts = attempts;
	}

	@Transactional
	public AuthResponse register(AuthRequests.Register request) {
		var username = request.username().trim();
		var email = request.email().trim().toLowerCase(Locale.ROOT);

		checkPasswordLength(request.password());
		if (users.existsByUsernameIgnoreCase(username)) {
			throw new ConflictException("Esse username já está em uso");
		}
		if (users.existsByEmailIgnoreCase(email)) {
			throw new ConflictException("Esse email já está registado");
		}

		var user = users.save(new User(username, email, passwordEncoder.encode(request.password()), request.displayName().trim()));
		return tokens.issue(user);
	}

	@Transactional
	public AuthResponse login(AuthRequests.Login request) {
		var login = request.login().trim();
		if (attempts.isBlocked(login)) {
			throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
				"Demasiadas tentativas falhadas. Tenta novamente daqui a 15 minutos.");
		}

		var user = users.findByEmailIgnoreCaseOrUsernameIgnoreCase(login, login).orElse(null);
		if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
			attempts.recordFailure(login);
			throw new UnauthorizedException("Credenciais inválidas");
		}

		attempts.clear(login);
		return tokens.issue(user);
	}

	@Transactional
	public AuthResponse changePassword(UUID userId, AuthRequests.ChangePassword request) {
		var user = users.findById(userId).orElseThrow(() -> new UnauthorizedException("Sessão inválida"));
		if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
			throw new BadRequestException("A password atual está errada");
		}
		checkPasswordLength(request.newPassword());

		user.changePassword(passwordEncoder.encode(request.newPassword()));
		tokens.signOutEverywhere(userId);
		return tokens.issue(user);
	}

	private static void checkPasswordLength(String password) {
		if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new BadRequestException("A password é demasiado longa");
		}
	}

}
