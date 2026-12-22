import { create } from 'zustand';

import { authRequest } from '@/store/auth';
import type { ExerciseInput, Routine } from '@/store/types';

export const MAX_ROUTINES = 10;

type RoutinesStatus = 'loading' | 'ready' | 'error';

export const useRoutinesStore = create<{ routines: Routine[]; status: RoutinesStatus }>(() => ({
  routines: [],
  status: 'loading',
}));

const { setState } = useRoutinesStore;

export const resetRoutines = () => setState({ routines: [], status: 'loading' });

export const loadRoutines = async () => {
  setState({ status: 'loading' });
  try {
    setState({ routines: await authRequest<Routine[]>('/routines'), status: 'ready' });
  } catch {
    setState({ status: 'error' });
  }
};

export const saveRoutine = async (id: string | null, name: string, exercises: ExerciseInput[]) => {
  const body = toRoutineRequest(name, exercises);
  const saved = id
    ? await authRequest<Routine>(`/routines/${id}`, { method: 'PUT', body })
    : await authRequest<Routine>('/routines', { method: 'POST', body });

  setState(({ routines }) => ({
    routines: id ? routines.map((r) => (r.id === id ? saved : r)) : [...routines, saved],
  }));
};

export const deleteRoutine = async (routineId: string) => {
  await authRequest(`/routines/${routineId}`, { method: 'DELETE' });
  setState(({ routines }) => ({ routines: routines.filter((r) => r.id !== routineId) }));
};

export const duplicateRoutine = async (routineId: string) => {
  const copy = await authRequest<Routine>(`/routines/${routineId}/duplicate`, { method: 'POST' });
  setState(({ routines }) => {
    const index = routines.findIndex((r) => r.id === routineId);
    return { routines: routines.toSpliced(index + 1, 0, copy) };
  });
};

function toRoutineRequest(name: string, exercises: ExerciseInput[]) {
  return {
    name,
    exercises: exercises.map(({ catalogId, restSeconds, sets }) => ({
      exerciseId: catalogId,
      restSeconds,
      sets: sets.map(({ kg, reps }) => ({ kg, reps })),
    })),
  };
}
