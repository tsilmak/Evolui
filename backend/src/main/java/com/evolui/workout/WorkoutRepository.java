package com.evolui.workout;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WorkoutRepository extends JpaRepository<WorkoutSession, UUID> {

	@Query("from WorkoutSession where userId = :userId order by finishedAt desc, id desc limit :size offset :offset")
	List<WorkoutSession> findHistory(UUID userId, int offset, int size);

	Optional<WorkoutSession> findByIdAndUserId(UUID id, UUID userId);

	Optional<WorkoutSession> findFirstByUserIdAndStartedAt(UUID userId, Instant startedAt);

}
