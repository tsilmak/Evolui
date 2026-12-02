import type { ComponentRef } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  View,
  type FlatList,
  type TextInput,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import type { Exercise } from '@/store/types';

export const SET_KEYBOARD_ID = 'set-keyboard';

export const exerciseListRef: { current: FlatList<Exercise> | null } = { current: null };

type InputRef = ComponentRef<typeof TextInput>;

const inputs = new Map<string, InputRef>();
let focusedId: string | null = null;
let pendingFocusId: string | null = null;

export const setInputId = (setId: string, field: 'kg' | 'reps') => `${setId}:${field}`;

export const registerSetInput = (id: string) => (input: InputRef | null) => {
  if (!input) return;
  inputs.set(id, input);
  if (id === pendingFocusId) {
    pendingFocusId = null;
    input.focus();
  }
  return () => {
    inputs.delete(id);
  };
};

export const setFocusedInput = (id: string) => {
  focusedId = id;
  pendingFocusId = null;
};

export const focusNextSetInput = () => {
  const { exercises, exerciseSets } = useActiveWorkoutStore.getState();
  const order = exercises.flatMap((e, exerciseIndex) =>
    (exerciseSets[e.id] ?? []).flatMap((s) => [
      { id: setInputId(s.id, 'kg'), exerciseIndex },
      { id: setInputId(s.id, 'reps'), exerciseIndex },
    ])
  );
  const index = order.findIndex((entry) => entry.id === focusedId);
  const next = index >= 0 ? order[index + 1] : undefined;

  if (!next) {
    Keyboard.dismiss();
    return;
  }

  const input = inputs.get(next.id);
  if (input) {
    input.focus();
    return;
  }

  pendingFocusId = next.id;
  exerciseListRef.current?.scrollToIndex({ index: next.exerciseIndex, viewPosition: 0.3 });
};

export function SetKeyboardBar() {
  if (Platform.OS !== 'ios') return null;

  return (
    <InputAccessoryView nativeID={SET_KEYBOARD_ID}>
      <View className="flex-row items-center justify-end gap-2 border-t border-border bg-card px-3 py-1.5">
        <Button variant="ghost" size="sm" onPress={focusNextSetInput}>
          <Text className="text-base">Seguinte</Text>
        </Button>
        <Button size="sm" className="rounded-full px-5" onPress={() => Keyboard.dismiss()}>
          <Text className="text-base">OK</Text>
        </Button>
      </View>
    </InputAccessoryView>
  );
}
