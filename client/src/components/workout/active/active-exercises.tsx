import { FlatList, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AddCard } from '@/components/common/add-card';
import { EmptyState } from '@/components/common/empty-state';
import { ActiveExercise } from '@/components/workout/active/active-exercise';
import { useRestPanelSpace } from '@/components/workout/active/rest-panel';
import { exerciseListRef } from '@/components/workout/active/set-keyboard';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { openExercisePicker } from '@/lib/navigation';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

export function ActiveExercises() {
  const exerciseIds = useActiveWorkoutStore(useShallow((s) => s.exercises.map((e) => e.id)));
  const { bottom } = useScreenInsets();
  const restPanelSpace = useRestPanelSpace();

  return (
    <FlatList
      ref={exerciseListRef}
      onScrollToIndexFailed={({ index, averageItemLength }) =>
        exerciseListRef.current?.scrollToOffset({ offset: index * averageItemLength })
      }
      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingBottom: bottom + restPanelSpace,
      }}
      data={exerciseIds}
      keyExtractor={(id) => id}
      renderItem={({ item }) => <ActiveExercise id={item} />}
      ItemSeparatorComponent={Gap}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={5}
      removeClippedSubviews={false}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      ListEmptyComponent={
        <EmptyState
          className="pt-[157px]"
          title="Ainda sem exercícios"
          action={{ label: 'Adicionar exercício', onPress: () => openExercisePicker() }}
        />
      }
      ListFooterComponent={
        exerciseIds.length > 0 ? (
          <View className="pt-4">
            <AddCard label="Adicionar exercício" onPress={() => openExercisePicker()} />
          </View>
        ) : undefined
      }
    />
  );
}

function Gap() {
  return <View className="h-4" />;
}
