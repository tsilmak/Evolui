import { useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { SearchField } from '@/components/common/search-field';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Card, Separator } from '@/components/ui/card';
import { CheckCircle } from '@/components/ui/check-circle';
import { Text } from '@/components/ui/text';
import { plural } from '@/lib/format';
import { goBackOr } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { addExercises } from '@/store/activeWorkout/actions';
import {
  ensureExercises,
  loadExercises,
  useExercisesStore,
  type CatalogExercise,
} from '@/store/exercises';
import { addDraftExercises } from '@/store/routines/draft';

export default function AddExerciseScreen() {
  const { destino } = useLocalSearchParams<{ destino?: string }>();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CatalogExercise[]>([]);
  const { exercises, loaded, error } = useExercisesStore();

  useEffect(ensureExercises, []);

  const search = normalizeForSearch(query);
  const results = exercises.filter((e) =>
    normalizeForSearch(`${e.name} ${e.muscle}`).includes(search)
  );

  const toggleSelected = (exercise: CatalogExercise) =>
    setSelected((current) =>
      current.includes(exercise) ? current.filter((e) => e !== exercise) : [...current, exercise]
    );

  const handleAdd = () => {
    if (destino === 'rotina') {
      addDraftExercises(selected);
      goBackOr('/editar-rotina');
    } else {
      addExercises(selected);
      goBackOr('/treino-ativo');
    }
  };

  return (
    <ScrollScreen
      title="Adicionar exercício"
      left={<CloseButton />}
      className="gap-4 pt-3.5"
      footer={
        selected.length > 0 && (
          <Button
            label={`Adicionar ${plural(selected.length, 'exercício', 'exercícios')}`}
            onPress={handleAdd}
          />
        )
      }>
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder="Procurar exercício"
        autoFocus={Platform.OS === 'web'}
      />

      {results.length > 0 && (
        <Card>
          {results.map((exercise, index) => (
            <Fragment key={exercise.id}>
              {index > 0 && <Separator inset={72} />}
              <ExerciseRow
                exercise={exercise}
                selected={selected.includes(exercise)}
                onToggle={() => toggleSelected(exercise)}
              />
            </Fragment>
          ))}
        </Card>
      )}

      {!loaded && !error && <SkeletonRows label="A carregar os exercícios" count={9} />}

      {error && (
        <EmptyState
          title="Não foi possível carregar os exercícios"
          action={{ label: 'Tentar novamente', onPress: loadExercises }}
        />
      )}

      {loaded && results.length === 0 && (
        <EmptyState title="Nenhum exercício encontrado" text="Procura pelo nome ou pelo músculo." />
      )}
    </ScrollScreen>
  );
}

function normalizeForSearch(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

type ExerciseRowProps = {
  exercise: CatalogExercise;
  selected: boolean;
  onToggle: () => void;
};

function ExerciseRow({ exercise: { name, muscle, imgURL }, selected, onToggle }: ExerciseRowProps) {
  return (
    <Pressable
      className="h-16 flex-row items-center gap-3 px-4 active:bg-fill"
      role="checkbox"
      aria-checked={selected}
      accessibilityLabel={name}
      onPress={onToggle}>
      <ExerciseImage uri={imgURL} className="size-11" />
      <View className="flex-1">
        <Text className={cn(selected && 'font-semibold')} numberOfLines={1}>
          {name}
        </Text>
        <Text className="text-base text-muted">{muscle}</Text>
      </View>
      <CheckCircle checked={selected} />
    </Pressable>
  );
}
