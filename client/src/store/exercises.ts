import { create } from 'zustand';

import { authRequest } from '@/store/auth';
import type { SetValues } from '@/store/types';

export type CatalogExercise = {
  id: string;
  name: string;
  muscle: string;
  equipment: string;
  imgURL: string;
  frames: string[];
  steps: string[];
};

export type ExerciseSession = { workoutId: string; date: string; sets: SetValues[] };

export const useExercisesStore = create<{ exercises: CatalogExercise[]; loaded: boolean }>(() => ({
  exercises: [],
  loaded: false,
}));

export const loadExercises = async () => {
  const exercises = await authRequest<CatalogExercise[]>('/exercises');
  useExercisesStore.setState({ exercises, loaded: true });
};

export const ensureExercises = () => {
  if (!useExercisesStore.getState().loaded) loadExercises().catch(console.warn);
};

export const fetchExerciseHistory = (id: string) =>
  authRequest<ExerciseSession[]>(`/exercises/${encodeURIComponent(id)}/history`);

export const useCatalogExercise = (id: string | undefined) =>
  useExercisesStore((s) => s.exercises.find((e) => e.id === id));
