package com.evolui.demo;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.demo")
public record DemoProperties(boolean enabled, String username, String email, String password, String displayName) {
}
