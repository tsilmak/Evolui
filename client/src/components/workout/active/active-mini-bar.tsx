import { Platform, Pressable, View } from 'react-native';
import { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { GlassSurface } from '@/components/common/glass-surface';
import Ionicons from '@/components/common/ionicons';
import { tabularNums } from '@/components/common/stat';
import { TransitionView } from '@/components/common/transition-view';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Text } from '@/components/ui/text';
import { Countdown, ElapsedTime } from '@/components/workout/active/clock';
import { confirmAction } from '@/lib/confirm';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openWorkout } from '@/lib/navigation';
import { finishWorkout } from '@/store/activeWorkout/actions';
import {
  selectCurrentExercise,
  selectTotals,
  useActiveWorkoutStore,
} from '@/store/activeWorkout/store';

const BAR_HEIGHT = 56;
const TAB_BAR_OFFSET = Platform.select({ android: 92, web: 84, default: 60 });

const COLLAPSED_BAR_SPACE = BAR_HEIGHT + 24;

const barStyle = {
  height: BAR_HEIGHT,
  borderRadius: BAR_HEIGHT / 2,
  paddingLeft: 6,
  paddingRight: 8,
};

export function useMiniBarSpace() {
  return useActiveWorkoutStore((s) => (s.workoutId ? COLLAPSED_BAR_SPACE : 0));
}

export function ActiveMiniBar() {
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const { bottom } = useSafeAreaInsets();

  if (startedAt === null) return null;

  return (
    <TransitionView
      entering={FadeIn}
      exiting={FadeOut}
      style={{
        position: 'absolute',
        left: 21,
        right: 21,
        bottom: bottom + TAB_BAR_OFFSET,
        elevation: 1000,
        alignItems: 'center',
      }}>
      <View style={centered(PAGE_WIDTH.form)}>
        <GlassSurface style={barStyle} fallbackClassName="border border-border bg-card">
          <CollapsedWorkoutContent startedAt={startedAt} />
        </GlassSurface>
      </View>
    </TransitionView>
  );
}

function CollapsedWorkoutContent({ startedAt }: { startedAt: number }) {
  const current = useActiveWorkoutStore(useShallow(selectCurrentExercise));
  const workoutName = useActiveWorkoutStore((s) => s.workoutName);
  const hasDoneSets = useActiveWorkoutStore((s) => selectTotals(s).sets > 0);
  const restEndsAt = useActiveWorkoutStore((s) => s.rest?.endsAt);

  const subtitle = current
    ? `${current.done} de ${current.total} séries`
    : hasDoneSets && 'Todas as séries concluídas';

  const handleDiscard = () =>
    confirmAction(
      'Descartar treino',
      'As séries feitas não ficam guardadas.',
      'Descartar',
      finishWorkout
    );

  return (
    <View className="flex-1 flex-row items-center gap-3">
      <Pressable
        className="flex-1 flex-row items-center gap-3 self-stretch active:opacity-70"
        accessibilityRole="button"
        accessibilityHint="Abre o treino"
        onPress={openWorkout}>
        {current ? (
          <ExerciseImage uri={current.imgURL} className="size-11" />
        ) : (
          <View className="size-11 items-center justify-center rounded-full border border-border bg-muted">
            <Ionicons name="barbell" size={22} className="text-muted-foreground" />
          </View>
        )}

        <View className="flex-1">
          <Text className="text-[15px] font-semibold leading-5" numberOfLines={1}>
            {current?.name ?? workoutName}
          </Text>
          {(restEndsAt || subtitle) && (
            <Text className="text-sm leading-5 text-muted-foreground" numberOfLines={1}>
              {restEndsAt ? (
                <>
                  Descanso: <Countdown endsAt={restEndsAt} />
                </>
              ) : (
                subtitle
              )}
            </Text>
          )}
        </View>

        <Text className="text-[15px] font-semibold" style={tabularNums}>
          <ElapsedTime startedAt={startedAt} />
        </Text>
      </Pressable>

      <Pressable
        className="size-10 items-center justify-center rounded-full bg-destructive/20 active:bg-destructive/30"
        accessibilityRole="button"
        accessibilityLabel="Descartar treino"
        onPress={handleDiscard}>
        <Ionicons name="close" size={22} className="text-destructive" />
      </Pressable>
    </View>
  );
}
