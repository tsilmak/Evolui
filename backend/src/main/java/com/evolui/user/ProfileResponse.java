package com.evolui.user;

import java.util.UUID;

public record ProfileResponse(UUID id, String username, String displayName, String avatarUrl, boolean privateAccount,
	boolean following, boolean requested) {
}
