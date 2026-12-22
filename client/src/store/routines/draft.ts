import { create } from 'zustand';

import { sortByIds, updateById } from '@/lib/list';
import { blankSet, exerciseFromCatalog, newId } from '@/store/defaults';
import { saveRoutine } from '@/store/routines/store';
import type { BaseSet, CatalogRef, ExerciseInput, Routine } from '@/store/types';

const DEFAULT_SETS = 3;
export const MAX_SETS = 10;

type Draft = { id: string | null; name: string; exercises: ExerciseInput[] };

const emptyDraft: Draft = { id: null, name: '', exercises: [] };

export const useRoutineDraft = create<Draft>(() => emptyDraft);

const { setState, getState } = useRoutineDraft;

export const startDraft = (routine?: Routine) => setState(routine ?? emptyDraft);

export const setDraftName = (name: string) => setState({ name });

export const addDraftExercises = (added: CatalogRef[]) =>
  setState(({ exercises }) => ({
    exercises: [
      ...exercises,
      ...added.map((exercise) => ({
        ...exerciseFromCatalog(exercise),
        sets: createSets(DEFAULT_SETS),
      })),
    ],
  }));

export const removeDraftExercise = (exerciseId: string) =>
  setState(({ exercises }) => ({ exercises: exercises.filter((e) => e.id !== exerciseId) }));

export const duplicateDraftExercise = (exerciseId: string) =>
  setState(({ exercises }) => ({
    exercises: exercises.flatMap((exercise) => {
      if (exercise.id !== exerciseId) return exercise;
      const sets = exercise.sets.map((set) => ({ ...set, id: newId() }));
      return [exercise, { ...exercise, id: newId(), sets }];
    }),
  }));

export const sortDraftExercises = (ids: string[]) =>
  setState(({ exercises }) => ({ exercises: sortByIds(exercises, ids) }));

export const setDraftRestTime = (exerciseId: string, restSeconds: number) =>
  setState(({ exercises }) => ({
    exercises: updateById(exercises, exerciseId, { restSeconds }),
  }));

export const addDraftSet = (exerciseId: string) =>
  updateSets(exerciseId, (sets) => {
    const last = sets.at(-1);
    return [...sets, ...createSets(1, last?.kg, last?.reps)];
  });

export const removeDraftSet = (exerciseId: string, setId: string) =>
  updateSets(exerciseId, (sets) => sets.filter((s) => s.id !== setId));

export const updateDraftSet = (
  exerciseId: string,
  setId: string,
  field: 'kg' | 'reps',
  value: number
) =>
  updateSets(exerciseId, (sets) => {
    const start = sets.findIndex((s) => s.id === setId);
    if (start === -1) return sets;

    const oldValue = sets[start][field];
    const next = [...sets];
    for (let i = start; i < next.length && next[i][field] === oldValue; i++) {
      next[i] = { ...next[i], [field]: value };
    }
    return next;
  });

export const saveDraft = () => {
  const { id, name, exercises } = getState();
  return saveRoutine(id, name.trim(), exercises);
};

function createSets(count: number, kg = 0, reps = 0) {
  return Array.from({ length: count }, () => ({ ...blankSet(), kg, reps }));
}

function updateSets(exerciseId: string, update: (sets: BaseSet[]) => BaseSet[]) {
  setState(({ exercises }) => ({
    exercises: exercises.map((e) => (e.id === exerciseId ? { ...e, sets: update(e.sets) } : e)),
  }));
}
