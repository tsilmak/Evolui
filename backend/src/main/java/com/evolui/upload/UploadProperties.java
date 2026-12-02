package com.evolui.upload;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.uploads")
public record UploadProperties(Path dir) {
}
