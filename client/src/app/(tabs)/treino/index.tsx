import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Card, Separator, Skeleton } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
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
      <Card>
        <Pressable
          className="h-14 flex-row items-center gap-3 px-4 active:bg-fill"
          accessibilityRole="button"
          onPress={startEmptyWorkout}>
          <View className="size-[30px] items-center justify-center rounded-full bg-button">
            <Icon name="plus" size={17} strokeWidth={2.8} color="white" />
          </View>
          <Text className="text-primary">Iniciar treino vazio</Text>
        </Pressable>
      </Card>

      {status === 'error' && (
        <EmptyState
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

          <Card>
            {routines.length === 0 && <RoutinesSkeleton />}
            {routines.map((routine, index) => (
              <Fragment key={routine.id}>
                {index > 0 && <Separator inset={76} />}
                <RoutineRow routine={routine} />
              </Fragment>
            ))}
          </Card>
        </View>
      )}
    </ScrollScreen>
  );
}

function RoutinesSkeleton() {
  return ['w-32', 'w-36', 'w-[84px]'].map((width, index) => (
    <Fragment key={width}>
      {index > 0 && <Separator inset={76} />}
      <View className="h-[76px] flex-row items-center gap-3 pl-4 pr-3.5">
        <Skeleton className="size-12 rounded-xl" />
        <View className="flex-1 gap-2">
          <Skeleton className={width} />
          <Skeleton className="h-3 w-[76px]" />
        </View>
        <Skeleton className="h-9 w-[78px] rounded-full" />
      </View>
    </Fragment>
  ));
}

function startEmptyWorkout() {
  startRoutine({ id: newId(), name: 'Treino vazio', exercises: [] });
}
