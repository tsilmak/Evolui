package com.evolui.user;

import java.util.UUID;

public record AuthorResponse(UUID id, String username, String displayName, String avatarUrl) {
}
