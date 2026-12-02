package com.evolui.workout;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.evolui.exercise.Exercise;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "session_exercises")
public class SessionExercise {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "session_id")
	private WorkoutSession session;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "exercise_id")
	private Exercise exercise;

	@Column(nullable = false)
	private int position;

	@Column(nullable = false)
	private int restSeconds;

	@OneToMany(mappedBy = "sessionExercise", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("position")
	private List<SessionSet> sets = new ArrayList<>();

	protected SessionExercise() {
	}

	public SessionExercise(WorkoutSession session, Exercise exercise, int position, int restSeconds) {
		this.session = session;
		this.exercise = exercise;
		this.position = position;
		this.restSeconds = restSeconds;
	}

	public UUID getId() {
		return id;
	}

	public WorkoutSession getSession() {
		return session;
	}

	public Exercise getExercise() {
		return exercise;
	}

	public int getRestSeconds() {
		return restSeconds;
	}

	public List<SessionSet> getSets() {
		return sets;
	}

	public List<SetValues> setValues() {
		return sets.stream().map(s -> new SetValues(s.getKg(), s.getReps())).toList();
	}

}
