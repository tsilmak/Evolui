import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';

import type { BaseSet, Exercise } from '@/store/types';

export type WorkoutSet = BaseSet & { done: boolean };

export type Rest = { endsAt: number; duration: number };

type ActiveWorkout = {
  workoutId: string | null;
  workoutName: string | null;
  startedAt: number | null;
  exercises: Exercise[];
  exerciseSets: Record<string, WorkoutSet[]>;
  lastExerciseId: string | null;
  rest: Rest | null;
};

export const emptyWorkout: ActiveWorkout = {
  workoutId: null,
  workoutName: null,
  startedAt: null,
  exercises: [],
  exerciseSets: {},
  lastExerciseId: null,
  rest: null,
};

const STORAGE_KEY = 'active-workout-storage';
const SAVE_DELAY_MS = 500;

let saveTimeout: ReturnType<typeof setTimeout> | undefined;
let unsaved: StorageValue<ActiveWorkout> | null = null;

const saveNow = () => {
  clearTimeout(saveTimeout);
  if (!unsaved) return;

  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(unsaved)).catch(console.warn);
  unsaved = null;
};

AppState.addEventListener('change', (state) => {
  if (state !== 'active') saveNow();
});

const debouncedStorage: PersistStorage<ActiveWorkout> = {
  getItem: async () => {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  },
  setItem: (_name, value) => {
    unsaved = value;
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(saveNow, SAVE_DELAY_MS);
  },
  removeItem: () => AsyncStorage.removeItem(STORAGE_KEY),
};

export const useActiveWorkoutStore = create<ActiveWorkout>()(
  persist(() => emptyWorkout, {
    name: STORAGE_KEY,
    storage: debouncedStorage,
    version: 2,
    migrate: () => emptyWorkout,
  })
);

export const selectTotals = (s: ActiveWorkout) => {
  const allSets = Object.values(s.exerciseSets).flat();
  const doneSets = allSets.filter((set) => set.done);

  return {
    sets: doneSets.length,
    totalSets: allSets.length,
    volume: doneSets.reduce((sum, set) => sum + set.kg * set.reps, 0),
  };
};

export const selectCurrentExercise = (s: ActiveWorkout) => {
  let lastIndex = s.exercises.findIndex((e) => e.id === s.lastExerciseId);
  if (lastIndex === -1) lastIndex = 0;

  const startingAtLast = [...s.exercises.slice(lastIndex), ...s.exercises.slice(0, lastIndex)];
  const exercise = startingAtLast.find((e) => s.exerciseSets[e.id]?.some((set) => !set.done));

  if (!exercise) return null;

  const sets = s.exerciseSets[exercise.id];

  return {
    name: exercise.name,
    imgURL: exercise.imgURL,
    done: sets.filter((set) => set.done).length,
    total: sets.length,
  };
};
