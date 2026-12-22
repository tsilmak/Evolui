package com.evolui.workout;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import org.hibernate.annotations.Formula;

@Entity
@Table(name = "workout_sessions")
public class WorkoutSession {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(nullable = false)
	private UUID userId;

	private UUID routineId;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private Instant startedAt;

	@Column(nullable = false)
	private Instant finishedAt;

	@Formula("(select p.id from posts p where p.workout_id = id)")
	private UUID postId;

	@OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("position")
	private List<SessionExercise> exercises = new ArrayList<>();

	protected WorkoutSession() {
	}

	public WorkoutSession(UUID userId, UUID routineId, String name, Instant startedAt, Instant finishedAt) {
		this.userId = userId;
		this.routineId = routineId;
		this.name = name;
		this.startedAt = startedAt;
		this.finishedAt = finishedAt;
	}

	public UUID getId() {
		return id;
	}

	public UUID getUserId() {
		return userId;
	}

	public UUID getRoutineId() {
		return routineId;
	}

	public String getName() {
		return name;
	}

	public Instant getStartedAt() {
		return startedAt;
	}

	public Instant getFinishedAt() {
		return finishedAt;
	}

	public UUID getPostId() {
		return postId;
	}

	public void setPostId(UUID postId) {
		this.postId = postId;
	}

	public List<SessionExercise> getExercises() {
		return exercises;
	}

}
