package com.evolui.routine;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import com.evolui.workout.SetValues;

public record RoutineResponse(UUID id, String name, List<ExerciseItem> exercises) {

	public record ExerciseItem(UUID id, String catalogId, String name, String imgURL, int restSeconds, List<SetItem> sets) {
	}

	public record SetItem(UUID id, BigDecimal kg, int reps, SetValues previous) {
	}

}
