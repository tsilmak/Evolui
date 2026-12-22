package com.evolui.workout;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SessionExerciseRepository extends JpaRepository<SessionExercise, UUID> {

	@Query("""
		select se from SessionExercise se
		join fetch se.session s
		where s.userId = :userId and se.exercise.id = :exerciseId
		order by s.finishedAt desc
		""")
	List<SessionExercise> findHistory(UUID userId, String exerciseId);

	@Query(value = """
		select * from (
			select se.*, rank() over (partition by se.exercise_id order by s.finished_at desc, s.id) as recency
			from session_exercises se
			join workout_sessions s on s.id = se.session_id
			where s.user_id = :userId and se.exercise_id in (:exerciseIds)
		) latest
		where recency = 1
		order by position
		""", nativeQuery = true)
	List<SessionExercise> findLatestPerExercise(UUID userId, Collection<String> exerciseIds);

}
