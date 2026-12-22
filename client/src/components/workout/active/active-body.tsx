import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useShallow } from 'zustand/react/shallow';

import Ionicons from '@/components/common/ionicons';
import { ExerciseReorder } from '@/components/exercise/exercise-reorder';
import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { ExerciseCard } from '@/components/workout/active/exercise-card';
import { exerciseListRef } from '@/components/workout/sets/set-keyboard';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openExercisePicker } from '@/lib/navigation';
import { moveExercise } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

export function ActiveBody() {
  const exercises = useActiveWorkoutStore((s) => s.exercises);
  const exerciseIds = useActiveWorkoutStore(useShallow((s) => s.exercises.map((e) => e.id)));

  return (
    <View className="flex-1">
      <ExerciseReorder exercises={exercises} onMove={moveExercise}>
        <FlatList
          ref={exerciseListRef}
          onScrollToIndexFailed={({ index, averageItemLength }) =>
            exerciseListRef.current?.scrollToOffset({ offset: index * averageItemLength })
          }
          style={{ flex: 1 }}
          data={exerciseIds}
          keyExtractor={(id) => id}
          renderItem={({ item, index }) => <ExerciseCard id={item} index={index} />}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={5}
          removeClippedSubviews={false}
          ItemSeparatorComponent={ExerciseSeparator}
          contentContainerStyle={[
            centered(PAGE_WIDTH.form),
            { flexGrow: 1, paddingTop: 16, paddingBottom: 40 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          ListEmptyComponent={EmptyWorkout}
          ListFooterComponent={
            exerciseIds.length > 0 ? (
              <View className="border-border mt-8 border-t px-4 pt-6">
                <AddExerciseButton />
              </View>
            ) : undefined
          }
        />
      </ExerciseReorder>
    </View>
  );
}

function ExerciseSeparator() {
  return <View className="h-8" />;
}

function AddExerciseButton({ size }: { size?: 'lg' }) {
  return (
    <Button size={size} onPress={() => openExercisePicker()}>
      <Ionicons name="barbell-outline" size={20} className="text-primary-foreground" />
      <Text className={size === 'lg' ? 'text-lg' : 'text-base'}>Adicionar Exercício</Text>
    </Button>
  );
}

function EmptyWorkout() {
  return (
    <View className="flex-1 justify-center gap-6 px-4 pb-16">
      <Text className="text-center text-xl font-semibold">Ainda sem exercícios</Text>
      <AddExerciseButton size="lg" />
    </View>
  );
}
