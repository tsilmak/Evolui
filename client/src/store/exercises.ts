import { create } from 'zustand';

import { errorMessage } from '@/lib/api';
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

type ExercisesState = { exercises: CatalogExercise[]; loaded: boolean; error: string | null };

export const useExercisesStore = create<ExercisesState>(() => ({
  exercises: [],
  loaded: false,
  error: null,
}));

const { setState, getState } = useExercisesStore;

export const loadExercises = async () => {
  setState({ error: null });
  try {
    setState({ exercises: await authRequest<CatalogExercise[]>('/exercises'), loaded: true });
  } catch (error) {
    setState({ error: errorMessage(error) });
  }
};

export const ensureExercises = () => {
  if (!getState().loaded) loadExercises();
};

export const fetchExerciseHistory = (id: string) =>
  authRequest<ExerciseSession[]>(`/exercises/${encodeURIComponent(id)}/history`);

export const useCatalogExercise = (id: string | undefined) =>
  useExercisesStore((s) => s.exercises.find((e) => e.id === id));
