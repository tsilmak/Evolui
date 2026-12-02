package com.evolui.exercise;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "exercises")
public class Exercise {

	@Id
	private String id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String muscle;

	@Column(nullable = false)
	private String equipment;

	@Column(nullable = false)
	private String imagePath;

	@ElementCollection
	@CollectionTable(name = "exercise_steps", joinColumns = @JoinColumn(name = "exercise_id"))
	@OrderColumn(name = "position")
	@Column(name = "text", nullable = false)
	private List<String> steps = new ArrayList<>();

	protected Exercise() {
	}

	public String getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getMuscle() {
		return muscle;
	}

	public String getEquipment() {
		return equipment;
	}

	public String getImagePath() {
		return imagePath;
	}

	public List<String> getSteps() {
		return steps;
	}

}
