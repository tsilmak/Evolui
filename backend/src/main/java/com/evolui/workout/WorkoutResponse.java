package com.evolui.workout;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.evolui.exercise.ExerciseImages;

public record WorkoutResponse(UUID id, UUID routineId, UUID postId, String name, Instant startedAt, Instant finishedAt,
	List<ExerciseItem> exercises) {

	public record ExerciseItem(UUID id, String catalogId, String name, String imgURL, int restSeconds, List<SetItem> sets) {
	}

	public record SetItem(UUID id, BigDecimal kg, int reps) {
	}

	public static WorkoutResponse from(WorkoutSession session, ExerciseImages images) {
		var exercises = session.getExercises().stream().map(exercise -> toExerciseItem(exercise, images)).toList();
		return new WorkoutResponse(session.getId(), session.getRoutineId(), session.getPostId(), session.getName(),
			session.getStartedAt(), session.getFinishedAt(), exercises);
	}

	private static ExerciseItem toExerciseItem(SessionExercise exercise, ExerciseImages images) {
		var sets = exercise.getSets().stream()
			.map(set -> new SetItem(set.getId(), set.getKg(), set.getReps()))
			.toList();
		return new ExerciseItem(exercise.getId(), exercise.getExercise().getId(), exercise.getExercise().getName(),
			images.imageUrl(exercise.getExercise()), exercise.getRestSeconds(), sets);
	}

}
