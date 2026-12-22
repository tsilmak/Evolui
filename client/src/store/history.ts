import { authRequest, fetchPage } from '@/store/auth';
import { ensurePost } from '@/store/posts';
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
  postId: string | null;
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

export const fetchWorkoutSession = async (id: string) => {
  const session = await authRequest<WorkoutSession>(`/workouts/${id}`);
  if (session.postId) await ensurePost(session.postId);
  return session;
};

export const fetchWorkoutHistory = (offset: number) =>
  fetchPage<WorkoutSession>('/workouts', offset, 20);

export const deleteWorkoutSession = async (id: string) => {
  await authRequest(`/workouts/${id}`, { method: 'DELETE' });
  workoutsChanged(id);
};
