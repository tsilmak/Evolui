package com.evolui.post;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface PostRepository extends JpaRepository<Post, UUID> {

	boolean existsByIdAndAuthorId(UUID id, UUID authorId);

	@Modifying
	@Query(value = "insert into post_likes (post_id, user_id) values (:postId, :userId) on conflict do nothing",
		nativeQuery = true)
	void like(UUID postId, UUID userId);

	@Modifying
	@Query(value = "delete from post_likes where post_id = :postId and user_id = :userId", nativeQuery = true)
	void unlike(UUID postId, UUID userId);

}
