package com.evolui.routine;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "routine_sets")
public class RoutineSet {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "routine_exercise_id")
	private RoutineExercise routineExercise;

	@Column(nullable = false)
	private int position;

	@Column(nullable = false, precision = 6, scale = 2)
	private BigDecimal kg;

	@Column(nullable = false)
	private int reps;

	protected RoutineSet() {
	}

	public RoutineSet(RoutineExercise routineExercise, int position, BigDecimal kg, int reps) {
		this.routineExercise = routineExercise;
		this.position = position;
		this.kg = kg;
		this.reps = reps;
	}

	public UUID getId() {
		return id;
	}

	public BigDecimal getKg() {
		return kg;
	}

	public int getReps() {
		return reps;
	}

}
