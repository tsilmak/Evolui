import { router, type Href } from 'expo-router';

import { chooseAction, confirmAction } from '@/lib/confirm';
import { clearWorkout, startWorkout } from '@/store/activeWorkout/actions';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { useAuthStore } from '@/store/auth';
import { startDraft } from '@/store/routines/draft';
import type { Routine } from '@/store/types';

export const openWorkout = () => router.push('/treino-ativo');

export const openFinishWorkout = () => router.push('/concluir-treino');

export const goBackOr = (fallback: Href) =>
  router.canGoBack() ? router.back() : router.replace(fallback);

export const closeScreen = () => goBackOr('/home');

export const minimizeWorkout = () => goBackOr('/treino');

export const openExercisePicker = (destino?: 'rotina') =>
  router.push({ pathname: '/adicionar-exercicio', params: { destino } });

export const openReorder = (destino?: 'rotina') =>
  router.push({ pathname: '/reordenar', params: { destino } });

export const openExercise = (id: string) =>
  router.push({ pathname: '/exercicio/[id]', params: { id } });

export const openPost = (id: string) =>
  router.push({ pathname: '/publicacao/[id]', params: { id } });

export const openComments = (id: string, escrever = false) =>
  router.push({
    pathname: '/comentarios/[id]',
    params: { id, ...(escrever && { escrever: '1' }) },
  });

export const openProfile = (id: string) =>
  useAuthStore.getState().user?.id === id
    ? router.navigate('/perfil')
    : router.push({ pathname: '/utilizador/[id]', params: { id } });

export const openConnections = (id: string, lista: 'followers' | 'following') =>
  router.push({ pathname: '/ligacoes/[id]', params: { id, lista } });

export const openWorkoutSession = (id: string) =>
  router.push({ pathname: '/sessao/[id]', params: { id } });

export const openHistory = () => router.push('/historico');

export const openRoutineEditor = (routine?: Routine) => {
  startDraft(routine);
  router.push('/editar-rotina');
};

export const startRoutine = (routine: Routine) => {
  const activeId = useActiveWorkoutStore.getState().routineId;

  const startNew = () => {
    startWorkout(routine);
    openWorkout();
  };

  if (activeId === routine.id) return openWorkout();
  if (activeId === null) return startNew();

  chooseAction(
    'Já tens um treino a decorrer',
    hasDoneSets()
      ? 'Se começares outro, as séries feitas não ficam guardadas.'
      : 'O que queres fazer?',
    [
      { text: 'Continuar o atual', onPress: openWorkout },
      { text: 'Começar novo', onPress: startNew, destructive: true },
    ]
  );
};

export const stopWorkout = () =>
  confirmAction(
    'Parar treino',
    hasDoneSets()
      ? 'As séries feitas não ficam guardadas.'
      : 'Tens a certeza que desejas parar o treino atual?',
    'Parar',
    clearWorkout
  );

const hasDoneSets = () => selectTotals(useActiveWorkoutStore.getState()).sets > 0;
