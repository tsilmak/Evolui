package com.evolui.post;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

	Optional<Comment> findByIdAndPostId(UUID id, UUID postId);

}
