package com.evolui.workout;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ExerciseSessionResponse(UUID workoutId, Instant date, List<SetValues> sets) {
}
