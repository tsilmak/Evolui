package com.evolui.exercise;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class ExerciseImages {

	private final String baseUrl;

	ExerciseImages(@Value("${app.exercise-images.base-url}") String baseUrl) {
		this.baseUrl = baseUrl;
	}

	public String imageUrl(Exercise exercise) {
		return imageUrl(exercise.getImagePath());
	}

	public String imageUrl(String imagePath) {
		return frameUrl(imagePath, 0);
	}

	public List<String> frameUrls(Exercise exercise) {
		return List.of(frameUrl(exercise.getImagePath(), 0), frameUrl(exercise.getImagePath(), 1));
	}

	private String frameUrl(String imagePath, int index) {
		return baseUrl + "/" + imagePath + "/" + index + ".jpg";
	}

}
