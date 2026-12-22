import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { ExerciseGuide } from '@/components/exercise/exercise-guide';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { ExerciseProgress, ProgressSkeleton } from '@/components/exercise/exercise-progress';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Heading, Text } from '@/components/ui/text';
import { useRequest } from '@/hooks/use-request';
import {
  ensureExercises,
  fetchExerciseHistory,
  loadExercises,
  useCatalogExercise,
  useExercisesStore,
} from '@/store/exercises';

const TABS = [
  { value: 'progress', label: 'Progresso' },
  { value: 'guide', label: 'Como fazer' },
] as const;

type Tab = (typeof TABS)[number]['value'];

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>('progress');
  const exercise = useCatalogExercise(id);
  const { loaded, error: catalogError } = useExercisesStore();
  const { data: sessions, error, reload } = useRequest(id, fetchExerciseHistory);

  useEffect(ensureExercises, []);

  if (!exercise) {
    return (
      <ScrollScreen title="Exercício" left={<BackButton />}>
        {loaded && <EmptyState title="Exercício não encontrado" />}
        {catalogError && (
          <EmptyState
            title="Não foi possível carregar o exercício"
            action={{ label: 'Tentar novamente', onPress: loadExercises }}
          />
        )}
        {!loaded && !catalogError && <ProgressSkeleton />}
      </ScrollScreen>
    );
  }

  return (
    <ScrollScreen
      title={exercise.name}
      titleOnScroll
      left={<BackButton />}
      className="gap-[18px] pt-3">
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Heading className="text-4xl" aria-level={1}>
            {exercise.name}
          </Heading>
          <Text className="text-muted">
            {exercise.muscle} · {exercise.equipment}
          </Text>
        </View>
        <ExerciseImage uri={exercise.imgURL} className="size-[72px] rounded-[18px]" />
      </View>

      <SegmentedControl options={TABS} value={tab} onChange={setTab} />

      {tab === 'progress' ? (
        <ExerciseProgress sessions={sessions} error={error} onRetry={reload} />
      ) : (
        <ExerciseGuide exercise={exercise} />
      )}
    </ScrollScreen>
  );
}
