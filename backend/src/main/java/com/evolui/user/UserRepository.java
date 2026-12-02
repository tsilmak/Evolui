package com.evolui.user;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, UUID> {

	boolean existsByUsernameIgnoreCase(String username);

	boolean existsByEmailIgnoreCase(String email);

	Optional<User> findByEmailIgnoreCaseOrUsernameIgnoreCase(String email, String username);

	@Modifying
	@Query(value = "insert into follows (follower_id, followee_id) values (:followerId, :followeeId) on conflict do nothing",
		nativeQuery = true)
	void follow(UUID followerId, UUID followeeId);

	@Modifying
	@Query(value = "delete from follows where follower_id = :followerId and followee_id = :followeeId", nativeQuery = true)
	void unfollow(UUID followerId, UUID followeeId);

	@Query(value = "select exists (select 1 from follows where follower_id = :followerId and followee_id = :followeeId)",
		nativeQuery = true)
	boolean isFollowing(UUID followerId, UUID followeeId);

	@Modifying
	@Query(value = "insert into follow_requests (requester_id, target_id) values (:requesterId, :targetId) on conflict do nothing",
		nativeQuery = true)
	void requestFollow(UUID requesterId, UUID targetId);

	@Modifying
	@Query(value = "delete from follow_requests where requester_id = :requesterId and target_id = :targetId", nativeQuery = true)
	int deleteFollowRequest(UUID requesterId, UUID targetId);

	@Modifying
	@Query(value = """
		insert into follows (follower_id, followee_id)
		select requester_id, target_id from follow_requests where target_id = :targetId
		on conflict do nothing
		""", nativeQuery = true)
	void acceptAllFollowRequests(UUID targetId);

	@Modifying
	@Query(value = "delete from follow_requests where target_id = :targetId", nativeQuery = true)
	void deleteAllFollowRequests(UUID targetId);

}
