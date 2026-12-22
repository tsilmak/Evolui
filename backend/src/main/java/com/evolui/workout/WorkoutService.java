package com.evolui.workout;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.evolui.error.BadRequestException;
import com.evolui.error.NotFoundException;
import com.evolui.exercise.ExerciseImages;
import com.evolui.exercise.ExerciseService;
import com.evolui.post.PostQueries;
import com.evolui.post.PostService;
import com.evolui.routine.Routine;
import com.evolui.routine.RoutineRepository;

@Service
public class WorkoutService {

	private final WorkoutRepository workouts;
	private final RoutineRepository routines;
	private final SessionExerciseRepository sessionExercises;
	private final ExerciseService exercises;
	private final ExerciseImages images;
	private final PostService posts;
	private final PostQueries postQueries;

	WorkoutService(WorkoutRepository workouts, RoutineRepository routines, SessionExerciseRepository sessionExercises,
		ExerciseService exercises, ExerciseImages images, PostService posts, PostQueries postQueries) {
		this.workouts = workouts;
		this.routines = routines;
		this.sessionExercises = sessionExercises;
		this.exercises = exercises;
		this.images = images;
		this.posts = posts;
		this.postQueries = postQueries;
	}

	@Transactional
	public WorkoutResponse create(UUID userId, WorkoutRequest request) {
		if (request.finishedAt().isBefore(request.startedAt())) {
			throw new BadRequestException("O treino não pode terminar antes de começar");
		}

		var alreadySaved = workouts.findFirstByUserIdAndStartedAt(userId, request.startedAt());
		if (alreadySaved.isPresent()) {
			return WorkoutResponse.from(alreadySaved.get(), images);
		}

		var routine = Optional.ofNullable(request.routineId()).flatMap(id -> routines.findByIdAndUserId(id, userId));
		routine.ifPresent(r -> saveRestTimes(r, request));

		var catalog = exercises.findAll(request.exercises().stream().map(WorkoutRequest.ExerciseItem::exerciseId).toList());
		var session = new WorkoutSession(userId, routine.map(Routine::getId).orElse(null), request.name().trim(),
			request.startedAt(), request.finishedAt());

		for (var item : request.exercises()) {
			var position = session.getExercises().size();
			var exercise = new SessionExercise(session, catalog.get(item.exerciseId()), position, item.restSeconds());
			for (var set : item.sets()) {
				exercise.getSets().add(new SessionSet(exercise, exercise.getSets().size(), set.kg(), set.reps()));
			}
			session.getExercises().add(exercise);
		}

		var saved = workouts.saveAndFlush(session);
		if (request.post() != null) {
			posts.shareWorkout(userId, saved.getId(), request.post());
		}
		return WorkoutResponse.from(saved, images);
	}

	@Transactional(readOnly = true)
	public List<WorkoutResponse> list(UUID userId, int page, int size) {
		return workouts.findByUserIdOrderByFinishedAtDesc(userId, PageRequest.of(page, size)).stream()
			.map(session -> WorkoutResponse.from(session, images))
			.toList();
	}

	@Transactional(readOnly = true)
	public WorkoutResponse get(UUID userId, UUID id) {
		if (!workouts.existsByIdAndUserId(id, userId) && !postQueries.isWorkoutVisible(userId, id)) {
			throw new NotFoundException("Treino não encontrado");
		}
		return WorkoutResponse.from(workouts.findById(id).orElseThrow(), images);
	}

	@Transactional
	public void delete(UUID userId, UUID id) {
		workouts.delete(find(userId, id));
	}

	@Transactional(readOnly = true)
	public List<ExerciseSessionResponse> exerciseHistory(UUID userId, String exerciseId) {
		return sessionExercises.findHistory(userId, exerciseId).stream()
			.map(e -> new ExerciseSessionResponse(e.getSession().getId(), e.getSession().getFinishedAt(), e.setValues()))
			.toList();
	}

	@Transactional(readOnly = true)
	public Map<String, List<SetValues>> lastSetsByExercise(UUID userId, Collection<String> exerciseIds) {
		if (exerciseIds.isEmpty()) {
			return Map.of();
		}
		var lastSets = new HashMap<String, List<SetValues>>();
		for (var exercise : sessionExercises.findLatestPerExercise(userId, exerciseIds)) {
			lastSets.put(exercise.getExercise().getId(), exercise.setValues());
		}
		return lastSets;
	}

	private static void saveRestTimes(Routine routine, WorkoutRequest request) {
		for (var exercise : routine.getExercises()) {
			for (var item : request.exercises()) {
				if (item.exerciseId().equals(exercise.getExercise().getId())) {
					exercise.setRestSeconds(item.restSeconds());
				}
			}
		}
	}

	private WorkoutSession find(UUID userId, UUID id) {
		return workouts.findByIdAndUserId(id, userId)
			.orElseThrow(() -> new NotFoundException("Treino não encontrado"));
	}

}
