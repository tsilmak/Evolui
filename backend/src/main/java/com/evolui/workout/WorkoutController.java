package com.evolui.workout;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.security.CurrentUser;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/workouts")
public class WorkoutController {

	private final WorkoutService workouts;
	private final WeekSummaryQueries weekSummaries;

	WorkoutController(WorkoutService workouts, WeekSummaryQueries weekSummaries) {
		this.workouts = workouts;
		this.weekSummaries = weekSummaries;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	WorkoutResponse create(@CurrentUser UUID userId, @Valid @RequestBody WorkoutRequest request) {
		return workouts.create(userId, request);
	}

	@GetMapping
	List<WorkoutResponse> list(@CurrentUser UUID userId, @RequestParam(defaultValue = "0") int offset,
		@RequestParam(defaultValue = "20") int size) {
		return workouts.list(userId, Math.max(offset, 0), Math.clamp(size, 1, 50));
	}

	@GetMapping("/weekly")
	List<WeekSummary> weekly(@CurrentUser UUID userId, @RequestParam(defaultValue = "12") int weeks) {
		return weekSummaries.lastWeeks(userId, Math.clamp(weeks, 1, 52));
	}

	@GetMapping("/{id}")
	WorkoutResponse get(@CurrentUser UUID userId, @PathVariable UUID id) {
		return workouts.get(userId, id);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@CurrentUser UUID userId, @PathVariable UUID id) {
		workouts.delete(userId, id);
	}

}
