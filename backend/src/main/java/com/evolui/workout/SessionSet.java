package com.evolui.workout;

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
@Table(name = "session_sets")
public class SessionSet {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "session_exercise_id")
	private SessionExercise sessionExercise;

	@Column(nullable = false)
	private int position;

	@Column(nullable = false, precision = 6, scale = 2)
	private BigDecimal kg;

	@Column(nullable = false)
	private int reps;

	protected SessionSet() {
	}

	public SessionSet(SessionExercise sessionExercise, int position, BigDecimal kg, int reps) {
		this.sessionExercise = sessionExercise;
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
