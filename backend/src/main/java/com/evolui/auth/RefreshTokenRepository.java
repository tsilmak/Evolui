package com.evolui.auth;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<RefreshToken> findByTokenHash(String tokenHash);

	@Modifying
	@Query("delete from RefreshToken t where t.userId = :userId")
	void deleteAllForUser(UUID userId);

	@Modifying
	@Query("delete from RefreshToken t where t.expiresAt < :cutoff or t.revokedAt < :cutoff")
	int deleteExpiredOrRevokedBefore(Instant cutoff);

}
