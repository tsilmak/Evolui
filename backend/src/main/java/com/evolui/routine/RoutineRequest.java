package com.evolui.routine;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record RoutineRequest(
	@NotBlank @Size(max = 100) String name,
	@NotNull @Size(max = 50) List<@Valid @NotNull ExerciseItem> exercises) {

	public record ExerciseItem(
		@NotBlank String exerciseId,
		@NotNull @PositiveOrZero Integer restSeconds,
		@NotNull @Size(max = 10) List<@Valid @NotNull SetItem> sets) {
	}

	public record SetItem(
		@NotNull @DecimalMin("0") @Digits(integer = 4, fraction = 2) BigDecimal kg,
		@NotNull @PositiveOrZero Integer reps) {
	}

}
