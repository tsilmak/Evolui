import { ActivityIndicator, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/common/empty-state';
import Ionicons from '@/components/common/ionicons';
import { Message } from '@/components/common/screen-status';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useMiniBarSpace } from '@/components/workout/active/active-mini-bar';
import { RoutineCard } from '@/components/workout/routine-card';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openRoutineEditor, startRoutine } from '@/lib/navigation';
import { newId } from '@/store/defaults';
import { loadRoutines, useRoutinesStore } from '@/store/routines/store';

export default function RoutinesScreen() {
  const { routines, status } = useRoutinesStore();
  const barSpace = useMiniBarSpace();
  const refreshControl = useRefreshControl(loadRoutines);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-8 p-4 md:p-8"
        contentContainerStyle={[centered(PAGE_WIDTH.grid), { paddingBottom: 16 + barSpace }]}
        refreshControl={refreshControl}>
        {Platform.OS === 'web' && <Text className="text-3xl font-bold">Treino</Text>}

        <Button variant="outline" size="lg" onPress={startEmptyWorkout}>
          <Ionicons name="add" size={20} className="text-foreground" />
          <Text className="text-base">Iniciar Treino Vazio</Text>
        </Button>

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="font-medium text-muted-foreground">
              As Minhas Rotinas ({routines.length})
            </Text>

            <Button variant="ghost" onPress={() => openRoutineEditor()}>
              <Ionicons name="add" size={16} className="text-foreground" />
              <Text>Criar Rotina</Text>
            </Button>
          </View>

          {status === 'loading' && routines.length === 0 && <ActivityIndicator className="py-8" />}

          {status === 'error' && (
            <Message
              className="py-6"
              text="Não foi possível carregar as rotinas."
              onRetry={retryLoad}
            />
          )}

          {status === 'ready' && routines.length === 0 && (
            <EmptyState
              icon="barbell-outline"
              text="Ainda não tens rotinas. Cria uma para começares o treino com os exercícios já prontos."
            />
          )}

          <View className="flex-row flex-wrap gap-3 xl:-mx-2 xl:gap-0">
            {routines.map((routine) => (
              <View key={routine.id} className="w-full xl:w-1/2 xl:p-2">
                <RoutineCard routine={routine} />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function startEmptyWorkout() {
  startRoutine({ id: newId(), name: 'Treino vazio', exercises: [] });
}

function retryLoad() {
  loadRoutines().catch(console.warn);
}
