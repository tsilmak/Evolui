import { Fragment } from 'react';
import { View } from 'react-native';

import { AddCard } from '@/components/common/add-card';
import { EmptyState } from '@/components/common/empty-state';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Card, Separator, Skeleton } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { Heading, Text } from '@/components/ui/text';
import { useMiniBarSpace } from '@/components/workout/active/mini-bar';
import { RoutineRow } from '@/components/workout/routine-row';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { showError } from '@/lib/confirm';
import { openRoutineEditor, startRoutine } from '@/lib/navigation';
import { newId } from '@/store/defaults';
import { loadRoutines, MAX_ROUTINES, useRoutinesStore } from '@/store/routines/store';

export default function WorkoutScreen() {
  const { routines, status } = useRoutinesStore();
  const miniBarSpace = useMiniBarSpace();
  const refreshControl = useRefreshControl(loadRoutines);
  const isFull = routines.length >= MAX_ROUTINES;

  const createRoutine = () =>
    isFull
      ? showError(`Já tens ${MAX_ROUTINES} rotinas`, 'Elimina uma para poderes criar outra.')
      : openRoutineEditor();

  return (
    <ScrollScreen
      title="Treino"
      largeTitle="beside"
      right={
        <IconButton icon="plus" strokeWidth={2.3} label="Criar rotina" onPress={createRoutine} />
      }
      bottomSpace={miniBarSpace}
      refreshControl={refreshControl}>
      <AddCard label="Iniciar treino vazio" onPress={startEmptyWorkout} />

      {status === 'error' && (
        <EmptyState
          className="pt-[186px]"
          title="Não foi possível carregar as rotinas"
          action={{ label: 'Tentar novamente', onPress: loadRoutines }}
        />
      )}

      {status === 'ready' && routines.length === 0 && (
        <EmptyState
          title="Ainda não tens rotinas"
          text="Cria uma rotina com os exercícios que costumas fazer."
          action={{ label: 'Criar rotina', onPress: createRoutine }}
        />
      )}

      {status !== 'error' && (routines.length > 0 || status === 'loading') && (
        <View className="gap-2.5">
          <View className="flex-row items-baseline justify-between">
            <Heading>Rotinas</Heading>
            {isFull && (
              <Text className="text-base text-muted">
                {routines.length} de {MAX_ROUTINES}
              </Text>
            )}
          </View>

          {routines.length === 0 ? (
            <SkeletonRows
              label="A carregar as rotinas"
              end={<Skeleton className="h-9 w-[78px] rounded-full" />}
            />
          ) : (
            <Card>
              {routines.map((routine, index) => (
                <Fragment key={routine.id}>
                  {index > 0 && <Separator inset={76} />}
                  <RoutineRow routine={routine} />
                </Fragment>
              ))}
            </Card>
          )}
        </View>
      )}
    </ScrollScreen>
  );
}

function startEmptyWorkout() {
  startRoutine({ id: newId(), name: 'Treino vazio', exercises: [] });
}
