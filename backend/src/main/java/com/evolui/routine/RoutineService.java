package com.evolui.routine;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.error.BadRequestException;
import com.evolui.error.NotFoundException;
import com.evolui.exercise.ExerciseImages;
import com.evolui.exercise.ExerciseService;
import com.evolui.workout.SessionExercise;
import com.evolui.workout.SetValues;
import com.evolui.workout.WorkoutService;

@Service
public class RoutineService {

	private static final int MAX_ROUTINES = 10;

	private final RoutineRepository routines;
	private final ExerciseService exercises;
	private final WorkoutService workouts;
	private final ExerciseImages images;

	RoutineService(RoutineRepository routines, ExerciseService exercises, WorkoutService workouts, ExerciseImages images) {
		this.routines = routines;
		this.exercises = exercises;
		this.workouts = workouts;
		this.images = images;
	}

	@Transactional(readOnly = true)
	public List<RoutineResponse> list(UUID userId) {
		return toResponses(userId, routines.findByUserIdOrderByPosition(userId));
	}

	@Transactional
	public RoutineResponse create(UUID userId, RoutineRequest request) {
		checkRoutineLimit(userId);
		var routine = new Routine(userId, request.name().trim(), routines.nextPosition(userId));
		addExercises(routine, request.exercises());
		return toResponse(userId, routines.saveAndFlush(routine));
	}

	@Transactional
	public RoutineResponse update(UUID userId, UUID id, RoutineRequest request) {
		var routine = find(userId, id);
		routine.setName(request.name().trim());
		routine.getExercises().clear();
		addExercises(routine, request.exercises());
		return toResponse(userId, routines.saveAndFlush(routine));
	}

	@Transactional
	public void delete(UUID userId, UUID id) {
		routines.delete(find(userId, id));
	}

	@Transactional
	public RoutineResponse duplicate(UUID userId, UUID id) {
		var original = find(userId, id);
		checkRoutineLimit(userId);
		routines.shiftPositionsAfter(userId, original.getPosition());

		var copy = new Routine(userId, original.getName() + " (cópia)", original.getPosition() + 1);
		for (var exercise : original.getExercises()) {
			var exerciseCopy = new RoutineExercise(copy, exercise.getExercise(), copy.getExercises().size(),
				exercise.getRestSeconds());
			for (var set : exercise.getSets()) {
				exerciseCopy.getSets().add(new RoutineSet(exerciseCopy, exerciseCopy.getSets().size(), set.getKg(), set.getReps()));
			}
			copy.getExercises().add(exerciseCopy);
		}

		return toResponse(userId, routines.saveAndFlush(copy));
	}

	private void checkRoutineLimit(UUID userId) {
		if (routines.countByUserId(userId) >= MAX_ROUTINES) {
			throw new BadRequestException("Só podes ter até " + MAX_ROUTINES + " rotinas");
		}
	}

	private void addExercises(Routine routine, List<RoutineRequest.ExerciseItem> items) {
		var catalog = exercises.findAll(items.stream().map(RoutineRequest.ExerciseItem::exerciseId).toList());

		for (var item : items) {
			var exercise = new RoutineExercise(routine, catalog.get(item.exerciseId()), routine.getExercises().size(),
				item.restSeconds());
			for (var set : item.sets()) {
				exercise.getSets().add(new RoutineSet(exercise, exercise.getSets().size(), set.kg(), set.reps()));
			}
			routine.getExercises().add(exercise);
		}
	}

	private Routine find(UUID userId, UUID id) {
		return routines.findByIdAndUserId(id, userId)
			.orElseThrow(() -> new NotFoundException("Rotina não encontrada"));
	}

	private RoutineResponse toResponse(UUID userId, Routine routine) {
		return toResponses(userId, List.of(routine)).getFirst();
	}

	private List<RoutineResponse> toResponses(UUID userId, List<Routine> list) {
		var exerciseIds = list.stream()
			.flatMap(routine -> routine.getExercises().stream())
			.map(exercise -> exercise.getExercise().getId())
			.collect(Collectors.toSet());
		var latest = workouts.latestPerExercise(userId, exerciseIds);

		return list.stream().map(routine -> mapRoutine(routine, latest)).toList();
	}

	private RoutineResponse mapRoutine(Routine routine, List<SessionExercise> latest) {
		var unused = new ArrayList<>(latest);
		var items = new ArrayList<RoutineResponse.ExerciseItem>();
		for (var exercise : routine.getExercises()) {
			var exerciseId = exercise.getExercise().getId();
			var previous = unused.stream().filter(e -> e.getExercise().getId().equals(exerciseId)).findFirst();
			previous.ifPresent(unused::remove);
			items.add(mapExercise(exercise, previous.map(SessionExercise::setValues).orElse(List.of())));
		}
		return new RoutineResponse(routine.getId(), routine.getName(), items);
	}

	private RoutineResponse.ExerciseItem mapExercise(RoutineExercise exercise, List<SetValues> previous) {
		var sets = exercise.getSets();
		var items = new ArrayList<RoutineResponse.SetItem>(sets.size());
		for (int i = 0; i < sets.size(); i++) {
			var set = sets.get(i);
			var previousSet = i < previous.size() ? previous.get(i) : null;
			items.add(new RoutineResponse.SetItem(set.getId(), set.getKg(), set.getReps(), previousSet));
		}
		return new RoutineResponse.ExerciseItem(exercise.getId(), exercise.getExercise().getId(), exercise.getExercise().getName(),
			images.imageUrl(exercise.getExercise()), exercise.getRestSeconds(), items);
	}

}
