package com.evolui.post;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.evolui.user.AuthorResponse;

public record PostResponse(UUID id, AuthorResponse author, String title, String caption, boolean sharedWithGym,
	Instant createdAt, List<Image> images, WorkoutSummary workout, boolean liked, long likeCount, long commentCount,
	boolean following) {

	public record Image(String uri, String alt) {
	}

	public record WorkoutSummary(UUID id, String name, long durationSeconds, BigDecimal volume, int sets,
		List<ExerciseSummary> exercises) {
	}

	public record ExerciseSummary(String catalogId, String name, String imgURL, int sets) {
	}

	PostResponse with(List<Image> images, WorkoutSummary workout) {
		return new PostResponse(id, author, title, caption, sharedWithGym, createdAt, images, workout, liked, likeCount,
			commentCount, following);
	}

}
