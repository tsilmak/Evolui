package com.evolui.routine;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface RoutineRepository extends JpaRepository<Routine, UUID> {

	List<Routine> findByUserIdOrderByPosition(UUID userId);

	Optional<Routine> findByIdAndUserId(UUID id, UUID userId);

	long countByUserId(UUID userId);

	@Query("select coalesce(max(r.position) + 1, 0) from Routine r where r.userId = :userId")
	int nextPosition(UUID userId);

	@Modifying
	@Query("update Routine r set r.position = r.position + 1 where r.userId = :userId and r.position > :position")
	void shiftPositionsAfter(UUID userId, int position);

}
