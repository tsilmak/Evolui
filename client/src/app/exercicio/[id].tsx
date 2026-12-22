import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Message, ScreenStatus } from '@/components/common/screen-status';
import { ExerciseDemo } from '@/components/exercise/exercise-demo';
import { ExerciseHistory } from '@/components/exercise/exercise-history';
import { Text } from '@/components/ui/text';
import { useRequest } from '@/hooks/use-request';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import {
  ensureExercises,
  fetchExerciseHistory,
  loadExercises,
  useCatalogExercise,
  useExercisesStore,
} from '@/store/exercises';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();

  const exercise = useCatalogExercise(id);
  const { loaded, error: loadError } = useExercisesStore();
  const { data: sessions, error, reload } = useRequest(id, fetchExerciseHistory);

  useEffect(ensureExercises, []);

  if (!exercise && loaded) return <ScreenStatus error="Exercício não encontrado." />;
  if (!exercise) return <ScreenStatus error={loadError} onRetry={loadExercises} />;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 px-4"
      contentContainerStyle={[
        centered(PAGE_WIDTH.form),
        { paddingTop: headerHeight + 8, paddingBottom: bottom + 24 },
      ]}
      scrollIndicatorInsets={{ top: headerHeight }}>
      <Stack.Screen options={{ title: exercise.name }} />

      <View className="gap-4">
        <ExerciseDemo frames={exercise.frames} name={exercise.name} />
        <View className="flex-row gap-2">
          <Chip>{exercise.muscle}</Chip>
          <Chip>{exercise.equipment}</Chip>
        </View>
      </View>

      <Section title="Como fazer">
        {exercise.steps.map((step, index) => (
          <View key={step} className="flex-row gap-3">
            <View className="size-7 items-center justify-center rounded-full bg-primary">
              <Text className="text-sm font-semibold text-primary-foreground">{index + 1}</Text>
            </View>
            <Text className="flex-1">{step}</Text>
          </View>
        ))}
      </Section>

      <Section title="Histórico">
        {sessions && <ExerciseHistory sessions={sessions} />}
        {!sessions && error && <Message text={error} onRetry={reload} />}
        {!sessions && !error && <ActivityIndicator className="self-start" />}
      </Section>
    </ScrollView>
  );
}

function Chip({ children }: { children: string }) {
  return (
    <View className="rounded-full bg-muted px-3 py-1">
      <Text className="text-sm font-medium">{children}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-4">
      <Text className="text-xl font-semibold">{title}</Text>
      {children}
    </View>
  );
}
