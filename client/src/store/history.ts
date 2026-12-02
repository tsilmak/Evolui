import { authRequest, fetchPage } from '@/store/auth';
import { workoutsChanged } from '@/store/sync';
import type { SetValues } from '@/store/types';

type SessionSet = SetValues & { id: string };

export type SessionExercise = {
  id: string;
  catalogId: string;
  name: string;
  imgURL: string;
  sets: SessionSet[];
};

export type WorkoutSession = {
  id: string;
  name: string;
  startedAt: string;
  finishedAt: string;
  exercises: SessionExercise[];
};

export type WeekSummary = {
  weekStart: string;
  workouts: number;
  durationSeconds: number;
  volume: number;
};

export const volumeOf = (sets: SetValues[]) =>
  sets.reduce((sum, set) => sum + set.kg * set.reps, 0);

export const durationOf = ({ startedAt, finishedAt }: WorkoutSession) =>
  (new Date(finishedAt).getTime() - new Date(startedAt).getTime()) / 1000;

export const fetchWorkoutSession = (id: string) => authRequest<WorkoutSession>(`/workouts/${id}`);

export const fetchWorkoutHistory = (page: number) =>
  fetchPage<WorkoutSession>('/workouts', page, 20);

export const deleteWorkoutSession = async (id: string) => {
  await authRequest(`/workouts/${id}`, { method: 'DELETE' });
  workoutsChanged(id);
};
