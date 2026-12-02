package com.evolui.upload;

import java.io.IOException;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.evolui.security.CurrentUser;

@RestController
@RequestMapping("/uploads")
public class UploadController {

	private final UploadFiles files;

	UploadController(UploadFiles files) {
		this.files = files;
	}

	public record UploadResponse(String url) {
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	UploadResponse upload(@CurrentUser UUID userId, @RequestParam MultipartFile file) throws IOException {
		return new UploadResponse(files.save(userId, file));
	}

}
