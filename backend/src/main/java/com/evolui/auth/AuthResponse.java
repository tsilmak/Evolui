package com.evolui.auth;

import com.evolui.user.UserResponse;

public record AuthResponse(String accessToken, String refreshToken, UserResponse user) {
}
