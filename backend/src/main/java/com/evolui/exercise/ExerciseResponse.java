package com.evolui.exercise;

import java.util.List;

public record ExerciseResponse(String id, String name, String muscle, String equipment, String imgURL,
	List<String> frames, List<String> steps) {

	public static ExerciseResponse from(Exercise exercise, ExerciseImages images) {
		return new ExerciseResponse(exercise.getId(), exercise.getName(), exercise.getMuscle(), exercise.getEquipment(),
			images.imageUrl(exercise), images.frameUrls(exercise), List.copyOf(exercise.getSteps()));
	}

}
