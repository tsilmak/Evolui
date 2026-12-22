import { moveItem, updateById } from '@/lib/list';
import { emptyWorkout, useActiveWorkoutStore, type WorkoutSet } from '@/store/activeWorkout/store';
import { blankSet, exerciseFromCatalog, newId } from '@/store/defaults';
import { fetchExerciseHistory } from '@/store/exercises';
import type { CatalogRef, Exercise, Routine, SetValues } from '@/store/types';

const { setState } = useActiveWorkoutStore;

export const MAX_WORKOUT_SETS = 50;

export const startWorkout = (routine: Routine) => {
  const exercises: Exercise[] = [];
  const exerciseSets: Record<string, WorkoutSet[]> = {};

  for (const { sets, ...exercise } of routine.exercises) {
    exercises.push(exercise);
    exerciseSets[exercise.id] = sets.map((set) => ({ ...set, done: false }));
  }

  setState({
    ...emptyWorkout,
    workoutId: routine.id,
    workoutName: routine.name,
    startedAt: Date.now(),
    exercises,
    exerciseSets,
  });
};

export const finishWorkout = () => setState(emptyWorkout);

export const toggleSet = (exerciseId: string, setId: string) =>
  setState((state) => {
    const sets = state.exerciseSets[exerciseId] ?? [];
    const wasDone = sets.find((s) => s.id === setId)?.done ?? false;
    const done = !wasDone;
    const exerciseSets = { ...state.exerciseSets, [exerciseId]: updateById(sets, setId, { done }) };

    if (!done) return { exerciseSets };

    const allDone = Object.values(exerciseSets)
      .flat()
      .every((set) => set.done);
    if (allDone) return { exerciseSets, lastExerciseId: exerciseId, rest: null };

    const restSeconds = state.exercises.find((e) => e.id === exerciseId)?.restSeconds ?? 0;
    if (restSeconds <= 0) return { exerciseSets, lastExerciseId: exerciseId };

    const duration = restSeconds * 1000;
    const rest = { endsAt: Date.now() + duration, duration };
    return { exerciseSets, lastExerciseId: exerciseId, rest };
  });

export const addSet = (exerciseId: string) =>
  updateSets(exerciseId, (sets) => {
    const { kg = 0, reps = 0 } = sets.at(-1) ?? {};
    return [...sets, newWorkoutSet({ kg, reps })];
  });

export const updateSet = (exerciseId: string, setId: string, values: Partial<SetValues>) =>
  updateSets(exerciseId, (sets) => updateById<WorkoutSet>(sets, setId, values));

export const removeSet = (exerciseId: string, setId: string) =>
  updateSets(exerciseId, (sets) => sets.filter((s) => s.id !== setId));

export const addExercises = (added: CatalogRef[]) => {
  const created = added.map(exerciseFromCatalog);

  setState(({ exercises, exerciseSets }) => {
    const nextSets = { ...exerciseSets };
    for (const exercise of created) {
      nextSets[exercise.id] = [newWorkoutSet()];
    }

    return { exercises: [...exercises, ...created], exerciseSets: nextSets };
  });

  created.forEach((exercise) => fillFromLastSession(exercise).catch(console.warn));
};

export const duplicateExercise = (exerciseId: string) =>
  setState(({ exercises, exerciseSets }) => {
    const index = exercises.findIndex((e) => e.id === exerciseId);
    if (index === -1) return {};

    const id = newId();

    return {
      exercises: exercises.toSpliced(index + 1, 0, { ...exercises[index], id }),
      exerciseSets: {
        ...exerciseSets,
        [id]: (exerciseSets[exerciseId] ?? []).map((s) => ({ ...s, id: newId(), done: false })),
      },
    };
  });

export const moveExercise = (from: number, to: number) =>
  setState(({ exercises }) => ({ exercises: moveItem(exercises, from, to) }));

export const removeExercise = (exerciseId: string) =>
  setState((state) => {
    const { [exerciseId]: _sets, ...exerciseSets } = state.exerciseSets;
    return { exercises: state.exercises.filter((e) => e.id !== exerciseId), exerciseSets };
  });

export const setRestTime = (exerciseId: string, restSeconds: number) =>
  setState(({ exercises }) => ({
    exercises: updateById(exercises, exerciseId, { restSeconds }),
  }));

export const adjustRest = (seconds: number) =>
  setState(({ rest }) => {
    if (!rest) return {};
    const endsAt = rest.endsAt + seconds * 1000;
    return {
      rest: endsAt > Date.now() ? { endsAt, duration: rest.duration + seconds * 1000 } : null,
    };
  });

export const skipRest = () => setState({ rest: null });

async function fillFromLastSession({ id, catalogId }: Exercise) {
  const [last] = await fetchExerciseHistory(catalogId);
  if (!last) return;

  updateSets(id, (sets) => {
    const untouched = sets.length === 1 && !sets[0].kg && !sets[0].reps && !sets[0].done;
    return untouched ? last.sets.map((set) => ({ ...newWorkoutSet(set), previous: set })) : sets;
  });
}

function newWorkoutSet(values?: SetValues): WorkoutSet {
  return { ...blankSet(), ...values, done: false };
}

function updateSets(exerciseId: string, update: (sets: WorkoutSet[]) => WorkoutSet[]) {
  setState(({ exerciseSets }) => ({
    exerciseSets: { ...exerciseSets, [exerciseId]: update(exerciseSets[exerciseId] ?? []) },
  }));
}
