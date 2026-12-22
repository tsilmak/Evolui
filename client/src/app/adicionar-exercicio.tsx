import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_BUTTON_SPACE, FloatingButton } from '@/components/common/floating-button';
import Ionicons from '@/components/common/ionicons';
import { Message } from '@/components/common/screen-status';
import { ExerciseListItem } from '@/components/exercise/exercise-list-item';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { plural } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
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
  const headerHeight = useStableHeaderHeight();
  const keyboardPadding = useKeyboardPadding();
  const { bottom } = useSafeAreaInsets();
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

  const addLabel = `Adicionar ${plural(selected.length, 'exercício', 'exercícios')}`;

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
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: headerHeight, paddingBottom: keyboardPadding }}>
      <View className="justify-center px-4 py-3" style={centered(PAGE_WIDTH.form)}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Procurar exercício"
          accessibilityLabel="Procurar exercício"
          autoFocus={Platform.OS === 'web'}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
          className="h-11 rounded-xl border border-input bg-background py-1 pl-10 pr-3 text-[16px] text-foreground shadow-sm shadow-black/5 placeholder:text-muted-foreground/50 web:outline-none dark:bg-input/30"
        />
        <Ionicons
          name="search"
          size={18}
          className="absolute left-7 text-muted-foreground"
          pointerEvents="none"
        />
      </View>

      <FlatList
        data={results}
        extraData={selected}
        keyExtractor={(exercise) => exercise.id}
        renderItem={({ item }) => (
          <ExerciseRow
            exercise={item}
            selected={selected.includes(item)}
            onToggle={() => toggleSelected(item)}
          />
        )}
        contentContainerStyle={[
          centered(PAGE_WIDTH.form),
          { paddingBottom: bottom + (selected.length ? FLOATING_BUTTON_SPACE : 16) },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        ListEmptyComponent={
          <Message
            className="mt-6"
            text={error ?? (loaded ? 'Nenhum exercício encontrado.' : 'A carregar exercícios…')}
            onRetry={error ? loadExercises : undefined}
          />
        }
      />

      {selected.length > 0 && <FloatingButton label={addLabel} onPress={handleAdd} />}
    </View>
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

function ExerciseRow({ exercise, selected, onToggle }: ExerciseRowProps) {
  return (
    <Pressable
      className={cn('px-4 py-2.5', selected ? 'bg-primary/10' : 'hover:bg-muted active:bg-muted')}
      role="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={exercise.name}
      onPress={onToggle}>
      <ExerciseListItem imgURL={exercise.imgURL} name={exercise.name} subtitle={exercise.muscle}>
        <Ionicons
          name={selected ? 'checkmark-circle' : 'add-circle-outline'}
          size={24}
          className="text-primary"
        />
      </ExerciseListItem>
    </Pressable>
  );
}
