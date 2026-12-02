package com.evolui.post;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class PostRequests {

	private PostRequests() {
	}

	public record WorkoutShare(
		@NotBlank @Size(max = 100) String title,
		@Size(max = 2000) String caption,
		boolean sharedWithGym,
		@NotNull @Size(max = 5) List<@Valid @NotNull Image> images) {
	}

	public record Image(
		@NotBlank @Size(max = 100) @Pattern(regexp = "^/uploads/[\\w.-]+$") String uri,
		@Size(max = 500) String alt) {
	}

	public record NewComment(@NotBlank @Size(max = 1000) String text) {
	}

}
