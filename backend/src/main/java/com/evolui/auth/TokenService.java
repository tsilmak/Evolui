package com.evolui.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.error.UnauthorizedException;
import com.evolui.security.JwtConfig;
import com.evolui.security.JwtProperties;
import com.evolui.user.User;
import com.evolui.user.UserRepository;
import com.evolui.user.UserResponse;

@Service
public class TokenService {

	private static final SecureRandom RANDOM = new SecureRandom();

	private final JwtEncoder encoder;
	private final RefreshTokenRepository refreshTokens;
	private final UserRepository users;
	private final JwtProperties properties;

	TokenService(JwtEncoder encoder, RefreshTokenRepository refreshTokens, UserRepository users, JwtProperties properties) {
		this.encoder = encoder;
		this.refreshTokens = refreshTokens;
		this.users = users;
		this.properties = properties;
	}

	@Transactional
	public AuthResponse issue(User user) {
		var now = Instant.now();
		var claims = JwtClaimsSet.builder()
			.issuer(JwtConfig.ISSUER)
			.subject(user.getId().toString())
			.issuedAt(now)
			.expiresAt(now.plus(properties.accessTtl()))
			.claim("username", user.getUsername())
			.build();
		var header = JwsHeader.with(MacAlgorithm.HS256).build();
		var accessToken = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

		var refreshToken = randomToken();
		refreshTokens.save(new RefreshToken(user.getId(), hash(refreshToken), now.plus(properties.refreshTtl())));

		return new AuthResponse(accessToken, refreshToken, UserResponse.from(user));
	}

	@Transactional
	public AuthResponse rotate(String rawToken) {
		var token = refreshTokens.findByTokenHash(hash(rawToken)).orElseThrow(TokenService::invalidToken);
		var now = Instant.now();

		if (token.isRevoked() || token.isExpired(now)) {
			throw invalidToken();
		}

		token.revoke(now);
		var user = users.findById(token.getUserId()).orElseThrow(TokenService::invalidToken);
		return issue(user);
	}

	@Transactional
	public void revoke(String rawToken) {
		var token = refreshTokens.findByTokenHash(hash(rawToken)).orElse(null);
		if (token != null && !token.isRevoked()) {
			token.revoke(Instant.now());
		}
	}

	@Transactional
	public void signOutEverywhere(UUID userId) {
		refreshTokens.deleteAllForUser(userId);
	}

	@Scheduled(cron = "0 0 4 * * *")
	@Transactional
	public void deleteOldTokens() {
		refreshTokens.deleteExpiredOrRevokedBefore(Instant.now().minus(Duration.ofDays(7)));
	}

	private static String randomToken() {
		var bytes = new byte[32];
		RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	private static String hash(String token) {
		try {
			var digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		}
		catch (NoSuchAlgorithmException ex) {
			throw new IllegalStateException(ex);
		}
	}

	private static UnauthorizedException invalidToken() {
		return new UnauthorizedException("Refresh token inválido ou expirado");
	}

}
