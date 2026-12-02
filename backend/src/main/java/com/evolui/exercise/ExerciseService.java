package com.evolui.exercise;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.error.BadRequestException;

@Service
public class ExerciseService {

	private final ExerciseRepository exercises;
	private final ExerciseImages images;

	ExerciseService(ExerciseRepository exercises, ExerciseImages images) {
		this.exercises = exercises;
		this.images = images;
	}

	@Transactional(readOnly = true)
	public List<ExerciseResponse> list() {
		return exercises.findAllByOrderByNameAsc().stream().map(e -> ExerciseResponse.from(e, images)).toList();
	}

	public Map<String, Exercise> findAll(Collection<String> ids) {
		var byId = new HashMap<String, Exercise>();
		for (var exercise : exercises.findAllById(ids)) {
			byId.put(exercise.getId(), exercise);
		}
		if (!byId.keySet().containsAll(ids)) {
			throw new BadRequestException("Exercício desconhecido");
		}
		return byId;
	}

}
