import { moveItem, updateById } from '@/lib/list';
import {
  emptyWorkout,
  useActiveWorkoutStore,
  type WorkoutExercise,
  type WorkoutSet,
} from '@/store/activeWorkout/store';
import { blankSet, exerciseFromCatalog, newId } from '@/store/defaults';
import { fetchExerciseHistory } from '@/store/exercises';
import type { CatalogRef, Routine, SetValues } from '@/store/types';

const { setState } = useActiveWorkoutStore;

export const MAX_WORKOUT_SETS = 50;

export const startWorkout = (routine: Routine) =>
  setState({
    ...emptyWorkout,
    routineId: routine.id,
    workoutName: routine.name,
    startedAt: Date.now(),
    exercises: routine.exercises.map((exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) => ({ ...set, done: false })),
    })),
  });

export const clearWorkout = () => setState(emptyWorkout);

export const toggleSet = (exerciseId: string, setId: string) =>
  setState((state) => {
    const exercise = state.exercises.find((e) => e.id === exerciseId);
    const set = exercise?.sets.find((s) => s.id === setId);
    if (!exercise || !set) return {};

    const done = !set.done;
    const sets = updateById(exercise.sets, setId, { done });
    const exercises = updateById(state.exercises, exerciseId, { sets });
    if (!done) return { exercises };

    const allDone = exercises.every((e) => e.sets.every((s) => s.done));
    if (allDone) return { exercises, lastExerciseId: exerciseId, rest: null };
    if (exercise.restSeconds <= 0) return { exercises, lastExerciseId: exerciseId };

    const duration = exercise.restSeconds * 1000;
    const rest = { endsAt: Date.now() + duration, duration };
    return { exercises, lastExerciseId: exerciseId, rest };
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
  const created = added.map((exercise) => ({
    ...exerciseFromCatalog(exercise),
    sets: [newWorkoutSet()],
  }));

  setState(({ exercises }) => ({ exercises: [...exercises, ...created] }));
  created.forEach((exercise) => fillFromLastSession(exercise).catch(console.warn));
};

export const duplicateExercise = (exerciseId: string) =>
  setState(({ exercises }) => {
    const index = exercises.findIndex((e) => e.id === exerciseId);
    if (index === -1) return {};

    const sets = exercises[index].sets.map((set) => ({ ...set, id: newId(), done: false }));
    const copy = { ...exercises[index], id: newId(), sets };
    return { exercises: exercises.toSpliced(index + 1, 0, copy) };
  });

export const moveExercise = (from: number, to: number) =>
  setState(({ exercises }) => ({ exercises: moveItem(exercises, from, to) }));

export const removeExercise = (exerciseId: string) =>
  setState(({ exercises }) => ({ exercises: exercises.filter((e) => e.id !== exerciseId) }));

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

async function fillFromLastSession({ id, catalogId }: WorkoutExercise) {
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
  setState(({ exercises }) => ({
    exercises: exercises.map((e) => (e.id === exerciseId ? { ...e, sets: update(e.sets) } : e)),
  }));
}
