package com.evolui.workout;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkoutRepository extends JpaRepository<WorkoutSession, UUID> {

	List<WorkoutSession> findByUserIdOrderByFinishedAtDesc(UUID userId, Pageable pageable);

	Optional<WorkoutSession> findByIdAndUserId(UUID id, UUID userId);

	Optional<WorkoutSession> findFirstByUserIdAndStartedAt(UUID userId, Instant startedAt);

	boolean existsByIdAndUserId(UUID id, UUID userId);

}
