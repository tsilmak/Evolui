package com.evolui.workout;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.evolui.post.PostRequests;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record WorkoutRequest(
	UUID routineId,
	@NotBlank @Size(max = 100) String name,
	@NotNull Instant startedAt,
	@NotNull Instant finishedAt,
	@NotEmpty @Size(max = 50) List<@Valid @NotNull ExerciseItem> exercises,
	@Valid PostRequests.WorkoutShare post) {

	public record ExerciseItem(
		String routineExerciseId,
		@NotBlank String exerciseId,
		@NotNull @PositiveOrZero Integer restSeconds,
		@NotEmpty @Size(max = 50) List<@Valid @NotNull SetItem> sets) {
	}

	public record SetItem(
		@NotNull @DecimalMin("0") @Digits(integer = 4, fraction = 2) BigDecimal kg,
		@NotNull @PositiveOrZero Integer reps) {
	}

}
