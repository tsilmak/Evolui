import * as Haptics from 'expo-haptics';
import { Platform, Pressable, useWindowDimensions, View } from 'react-native';

import { NumberInput } from '@/components/common/number-input';
import { SwipeToDelete } from '@/components/common/swipe-to-delete';
import { CheckCircle } from '@/components/ui/check-circle';
import { Text } from '@/components/ui/text';
import {
  focusNextSetInput,
  registerSetInput,
  SET_KEYBOARD_ID,
  setFocusedInput,
  setInputId,
} from '@/components/workout/active/set-keyboard';
import { SetNumber } from '@/components/workout/set-number';
import { formatSet } from '@/lib/format';
import { cn } from '@/lib/utils';
import { removeSet, toggleSet, updateSet } from '@/store/activeWorkout/actions';
import type { WorkoutSet } from '@/store/activeWorkout/store';

const NARROW_WIDTH = 380;

type SetRowProps = { exerciseId: string; set: WorkoutSet; number: number };

export function SetRow({ exerciseId, set, number }: SetRowProps) {
  const { id, done, previous } = set;
  const isNarrow = useWindowDimensions().width < NARROW_WIDTH;

  const handleUsePrevious = () => {
    if (!previous) return;
    Haptics.selectionAsync();
    updateSet(exerciseId, id, { kg: previous.kg, reps: previous.reps });
  };

  const handleToggle = () => {
    if (!done) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSet(exerciseId, id);
  };

  return (
    <SwipeToDelete enabled={Platform.OS !== 'web'} onDelete={() => removeSet(exerciseId, id)}>
      <View className={cn('group h-14 flex-row items-center px-2', done ? 'bg-done' : 'bg-card')}>
        <SetNumber
          number={number}
          className="w-10"
          removeLabel={`Remover série ${number}`}
          onRemove={() => removeSet(exerciseId, id)}
        />

        <Pressable
          className="h-full flex-1 items-center justify-center active:opacity-60"
          disabled={!previous}
          accessibilityRole="button"
          accessibilityLabel={
            previous ? `Usar os valores anteriores: ${formatSet(previous)}` : undefined
          }
          onPress={handleUsePrevious}>
          <Text
            className={cn(
              'text-base',
              done || !previous ? 'text-muted' : 'font-medium text-primary'
            )}
            numberOfLines={1}>
            {previous ? formatSet(previous, isNarrow ? '' : ' kg') : '–'}
          </Text>
        </Pressable>

        <SetInput
          className="w-[72px]"
          inputId={setInputId(id, 'kg')}
          value={set.kg}
          decimal
          done={done}
          label={`Kg da série ${number}`}
          onChange={(kg) => updateSet(exerciseId, id, { kg })}
        />
        <SetInput
          className="w-[54px]"
          inputId={setInputId(id, 'reps')}
          value={set.reps}
          done={done}
          label={`Repetições da série ${number}`}
          onChange={(reps) => updateSet(exerciseId, id, { reps })}
        />

        <Pressable
          className="h-full w-12 items-center justify-center active:opacity-60"
          role="checkbox"
          aria-checked={done}
          accessibilityLabel={`Série ${number} concluída`}
          onPress={handleToggle}>
          <CheckCircle checked={done} size={28} color="success" />
        </Pressable>
      </View>
    </SwipeToDelete>
  );
}

type SetInputProps = {
  inputId: string;
  value: number;
  decimal?: boolean;
  done: boolean;
  label: string;
  className: string;
  onChange: (value: number) => void;
};

function SetInput({ inputId, value, decimal, done, label, className, onChange }: SetInputProps) {
  return (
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
        'mx-1 h-11 rounded-xl text-[22px] font-bold',
        done && 'bg-transparent',
        className
      )}
    />
  );
}
