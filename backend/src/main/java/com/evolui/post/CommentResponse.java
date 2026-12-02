package com.evolui.post;

import java.time.Instant;
import java.util.UUID;

import com.evolui.user.AuthorResponse;

public record CommentResponse(UUID id, AuthorResponse author, String text, Instant createdAt) {
}
