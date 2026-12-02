package com.evolui.post;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public record PostImage(@Column(nullable = false) String url, @Column(nullable = false) String alt) {
}
