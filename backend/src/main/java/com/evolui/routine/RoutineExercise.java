package com.evolui.routine;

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
@Table(name = "routine_exercises")
public class RoutineExercise {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "routine_id")
	private Routine routine;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "exercise_id")
	private Exercise exercise;

	@Column(nullable = false)
	private int position;

	@Column(nullable = false)
	private int restSeconds;

	@OneToMany(mappedBy = "routineExercise", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("position")
	private List<RoutineSet> sets = new ArrayList<>();

	protected RoutineExercise() {
	}

	public RoutineExercise(Routine routine, Exercise exercise, int position, int restSeconds) {
		this.routine = routine;
		this.exercise = exercise;
		this.position = position;
		this.restSeconds = restSeconds;
	}

	public UUID getId() {
		return id;
	}

	public Exercise getExercise() {
		return exercise;
	}

	public int getRestSeconds() {
		return restSeconds;
	}

	public void setRestSeconds(int restSeconds) {
		this.restSeconds = restSeconds;
	}

	public List<RoutineSet> getSets() {
		return sets;
	}

}
