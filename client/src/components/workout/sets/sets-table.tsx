import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { NumberInput } from '@/components/common/number-input';
import { SwipeToDelete } from '@/components/common/swipe-to-delete';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { RemoveSetButton, RemoveSetSpacer } from '@/components/workout/sets/remove-set-button';
import {
  focusNextSetInput,
  registerSetInput,
  SET_KEYBOARD_ID,
  setFocusedInput,
  setInputId,
} from '@/components/workout/sets/set-keyboard';
import { formatSet } from '@/lib/format';
import { cn } from '@/lib/utils';
import { removeSet, toggleSet, updateSet } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

const COLUMNS = {
  set: 'w-12',
  previous: 'flex-1',
  kg: 'w-16',
  reps: 'w-16',
  done: 'w-12',
};

export function SetsTableHeader() {
  return (
    <View className="mb-2 flex-row items-center px-4">
      <Cell col="set">
        <HeaderLabel>Série</HeaderLabel>
      </Cell>
      <Cell col="previous">
        <HeaderLabel>Anterior</HeaderLabel>
      </Cell>
      <Cell col="kg" className="flex-row justify-center gap-1">
        <Ionicons name="barbell-outline" size={14} className="text-muted-foreground" />
        <HeaderLabel>Kg</HeaderLabel>
      </Cell>
      <Cell col="reps">
        <HeaderLabel>Reps</HeaderLabel>
      </Cell>
      <Cell col="done">
        <Ionicons name="checkmark" size={16} className="text-muted-foreground" />
      </Cell>
      <RemoveSetSpacer />
    </View>
  );
}

type SetRowProps = {
  exerciseId: string;
  setId: string;
  number: number;
};

export function SetRow({ exerciseId, setId, number }: SetRowProps) {
  const set = useActiveWorkoutStore((s) => s.exerciseSets[exerciseId]?.find((x) => x.id === setId));

  if (!set) return null;

  const { done, previous } = set;

  const handleUsePrevious = () => {
    if (!previous) return;
    Haptics.selectionAsync();
    updateSet(exerciseId, setId, { kg: previous.kg, reps: previous.reps });
  };

  const handleToggle = () => {
    if (!done) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSet(exerciseId, setId);
  };

  return (
    <SwipeToDelete enabled={Platform.OS !== 'web'} onDelete={() => removeSet(exerciseId, setId)}>
      <View
        className={cn(
          'h-14 flex-row items-center px-4',
          done ? 'bg-success-muted' : 'bg-background'
        )}>
        <Cell col="set">
          <Text className="text-lg font-semibold">{number}</Text>
        </Cell>
        <Cell col="previous">
          <Pressable
            className="active:opacity-50"
            hitSlop={8}
            disabled={!previous}
            accessibilityRole="button"
            accessibilityLabel="Usar valores anteriores"
            onPress={handleUsePrevious}>
            <Text className="text-lg text-muted-foreground" numberOfLines={1}>
              {previous ? formatSet(previous) : '-'}
            </Text>
          </Pressable>
        </Cell>
        <Cell col="kg">
          <SetInput
            inputId={setInputId(setId, 'kg')}
            value={set.kg}
            decimal
            done={done}
            label={`Kg da série ${number}`}
            onChange={(kg) => updateSet(exerciseId, setId, { kg })}
          />
        </Cell>
        <Cell col="reps">
          <SetInput
            inputId={setInputId(setId, 'reps')}
            value={set.reps}
            done={done}
            label={`Repetições da série ${number}`}
            onChange={(reps) => updateSet(exerciseId, setId, { reps })}
          />
        </Cell>
        <Cell col="done">
          <Button
            variant="secondary"
            size="icon"
            className={cn('h-8 w-9 shadow-none', done && 'bg-success active:bg-success/90')}
            hitSlop={8}
            role="checkbox"
            accessibilityLabel={`Série ${number} concluída`}
            accessibilityState={{ checked: done }}
            onPress={handleToggle}>
            <Ionicons
              name="checkmark"
              size={18}
              className={done ? 'text-success-foreground' : 'text-muted-foreground'}
            />
          </Button>
        </Cell>
        <RemoveSetButton
          label={`Remover série ${number}`}
          onPress={() => removeSet(exerciseId, setId)}
        />
      </View>
    </SwipeToDelete>
  );
}

type CellProps = {
  col: keyof typeof COLUMNS;
  className?: string;
  children: ReactNode;
};

function Cell({ col, className, children }: CellProps) {
  return <View className={cn('items-center', COLUMNS[col], className)}>{children}</View>;
}

function HeaderLabel({ children }: { children: string }) {
  return <Text className="font-medium text-muted-foreground">{children}</Text>;
}

type SetInputProps = {
  inputId: string;
  value: number;
  decimal?: boolean;
  done: boolean;
  label: string;
  onChange: (value: number) => void;
};

function SetInput({ inputId, value, decimal, done, label, onChange }: SetInputProps) {
  return (
    <View className={cn('h-9 w-14 justify-center rounded-md', !done && 'bg-muted')}>
      <NumberInput
        ref={registerSetInput(inputId)}
        value={value}
        decimal={decimal}
        onChangeValue={onChange}
        inputAccessoryViewID={SET_KEYBOARD_ID}
        returnKeyType="next"
        submitBehavior="submit"
        onFocus={() => setFocusedInput(inputId)}
        onSubmitEditing={focusNextSetInput}
        accessibilityLabel={label}
        className={cn(
          'h-14 p-0 text-center text-[18px] font-medium placeholder:text-muted-foreground/50 web:outline-none',
          done ? 'text-foreground' : 'text-muted-foreground'
        )}
      />
    </View>
  );
}
