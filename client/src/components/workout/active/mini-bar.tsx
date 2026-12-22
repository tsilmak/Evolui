import { Platform, Pressable, View } from 'react-native';
import { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { TransitionView } from '@/components/common/transition-view';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { hasLiquidGlass, Surface } from '@/components/ui/surface';
import { Text } from '@/components/ui/text';
import { Countdown, ElapsedTime } from '@/components/workout/active/clock';
import { RestRing } from '@/components/workout/active/rest-progress';
import { plural } from '@/lib/format';
import { openWorkout, stopWorkout } from '@/lib/navigation';
import {
  selectCurrentExercise,
  selectTotals,
  useActiveWorkoutStore,
} from '@/store/activeWorkout/store';

const BAR_HEIGHT = 58;
const BAR_GAP = 12;
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 49 : 80;

export function useMiniBarSpace() {
  const hasWorkout = useActiveWorkoutStore((s) => s.startedAt !== null);

  return hasWorkout && !hasLiquidGlass ? BAR_HEIGHT + BAR_GAP : 0;
}

export function FloatingMiniBar() {
  const hasWorkout = useActiveWorkoutStore((s) => s.startedAt !== null);
  const { bottom } = useSafeAreaInsets();

  if (!hasWorkout) return null;

  return (
    <TransitionView
      entering={FadeIn}
      exiting={FadeOut}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: bottom + TAB_BAR_HEIGHT + BAR_GAP,
      }}>
      <Surface className="rounded-full" style={{ height: BAR_HEIGHT }}>
        <MiniBar />
      </Surface>
    </TransitionView>
  );
}

export function MiniBar({ inline = false }: { inline?: boolean }) {
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const current = useActiveWorkoutStore(useShallow(selectCurrentExercise));
  const workoutName = useActiveWorkoutStore((s) => s.workoutName);
  const hasDoneSets = useActiveWorkoutStore((s) => selectTotals(s).sets > 0);
  const rest = useActiveWorkoutStore((s) => s.rest);

  if (startedAt === null) return null;

  const name = current?.name ?? workoutName;
  const progress = current
    ? `${current.done} de ${plural(current.total, 'série', 'séries')}`
    : hasDoneSets && 'Todas as séries concluídas';

  return (
    <View className="flex-1 flex-row items-center px-[7px]">
      <Pressable
        className="flex-1 flex-row items-center gap-2.5 self-stretch pr-2 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel="Abrir o treino a decorrer"
        onPress={openWorkout}>
        <View className="size-11 items-center justify-center">
          {rest && <RestRing {...rest} />}
          {current ? (
            <ExerciseImage
              uri={current.imgURL}
              className={rest ? 'size-[38px] rounded-full' : 'size-11 rounded-full'}
            />
          ) : (
            <Icon name="dumbbell" size={25} color="muted" />
          )}
        </View>

        <View className="flex-1">
          <Text className="text-base font-semibold tabular-nums" numberOfLines={1}>
            {rest ? (
              <>
                Descanso <Countdown endsAt={rest.endsAt} />
              </>
            ) : (
              name
            )}
          </Text>
          {!inline && (rest || progress) && (
            <Text className="text-sm text-muted" numberOfLines={1}>
              {rest && progress ? `${name} · ${progress}` : rest ? name : progress}
            </Text>
          )}
        </View>

        <Text className="font-semibold tabular-nums">
          <ElapsedTime startedAt={startedAt} />
        </Text>
      </Pressable>

      <IconButton
        icon="stop"
        size={24}
        color="destructive"
        variant="fill"
        label="Parar treino"
        onPress={stopWorkout}
      />
    </View>
  );
}
