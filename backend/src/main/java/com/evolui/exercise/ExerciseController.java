package com.evolui.exercise;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.evolui.security.CurrentUser;
import com.evolui.workout.ExerciseSessionResponse;
import com.evolui.workout.WorkoutService;

@RestController
@RequestMapping("/exercises")
public class ExerciseController {

	private final ExerciseService exercises;
	private final WorkoutService workouts;

	ExerciseController(ExerciseService exercises, WorkoutService workouts) {
		this.exercises = exercises;
		this.workouts = workouts;
	}

	@GetMapping
	List<ExerciseResponse> list() {
		return exercises.list();
	}

	@GetMapping("/{id}/history")
	List<ExerciseSessionResponse> history(@CurrentUser UUID userId, @PathVariable String id) {
		return workouts.exerciseHistory(userId, id);
	}

}
