import { Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/surface';
import { Text } from '@/components/ui/text';
import { Countdown } from '@/components/workout/active/clock';
import { RestBar } from '@/components/workout/active/rest-progress';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { adjustRest, skipRest } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore, type Rest } from '@/store/activeWorkout/store';

const PANEL_SPACE = 184;
const COMPACT_SPACE = 80;

export function useRestPanelSpace() {
  const isResting = useActiveWorkoutStore((s) => s.rest !== null);
  const keyboardHeight = useKeyboardHeight();

  if (!isResting) return 0;
  return keyboardHeight ? COMPACT_SPACE : PANEL_SPACE;
}

export function RestPanel() {
  const rest = useActiveWorkoutStore((s) => s.rest);
  const keyboardHeight = useKeyboardHeight();

  if (!rest) return null;

  return keyboardHeight ? (
    <CompactPanel rest={rest} bottom={keyboardHeight + 8} />
  ) : (
    <FullPanel rest={rest} />
  );
}

function FullPanel({ rest }: { rest: Rest }) {
  const { bottom } = useScreenInsets();

  return (
    <Surface
      className="absolute inset-x-3 rounded-[36px] px-[18px] pb-[18px] pt-4"
      style={{ bottom: Platform.OS === 'ios' ? 14 : bottom }}>
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-base font-semibold text-muted">Descanso</Text>
          <Text className="text-5xl font-bold tabular-nums leading-[46px]">
            <Countdown endsAt={rest.endsAt} />
          </Text>
        </View>
        <SkipButton className="px-[18px]" />
      </View>

      <View className="mb-3.5 mt-3">
        <RestBar height={6} {...rest} />
      </View>

      <View className="flex-row gap-2.5">
        <Button
          label="−15 s"
          variant="fill"
          className="h-[46px] flex-1"
          onPress={() => adjustRest(-15)}
        />
        <Button
          label="+15 s"
          variant="fill"
          className="h-[46px] flex-1"
          onPress={() => adjustRest(15)}
        />
      </View>
    </Surface>
  );
}

function CompactPanel({ rest, bottom }: { rest: Rest; bottom: number }) {
  return (
    <Surface
      className="absolute inset-x-3 h-[72px] flex-row items-center gap-1.5 rounded-[30px] pb-[11px] pl-5 pr-2.5"
      style={{ bottom }}>
      <Text className="flex-1 text-3xl font-bold tabular-nums">
        <Countdown endsAt={rest.endsAt} />
      </Text>
      <Button
        label="−15 s"
        variant="fill"
        size="sm"
        className="h-11 px-[13px]"
        onPress={() => adjustRest(-15)}
      />
      <Button
        label="+15 s"
        variant="fill"
        size="sm"
        className="h-11 px-[13px]"
        onPress={() => adjustRest(15)}
      />
      <SkipButton className="px-[13px]" />
      <View className="absolute inset-x-5 bottom-[7px]">
        <RestBar height={4} {...rest} />
      </View>
    </Surface>
  );
}

function SkipButton({ className }: { className: string }) {
  return (
    <Button
      label="Terminar"
      accessibilityLabel="Terminar descanso"
      variant="fill"
      size="sm"
      className={`h-11 ${className}`}
      onPress={skipRest}
    />
  );
}
