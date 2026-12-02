package com.evolui.workout;

import java.time.LocalDate;

public record WeekSummary(LocalDate weekStart, long workouts, long durationSeconds, double volume) {
}
