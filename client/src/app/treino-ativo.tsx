import { Platform, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { Stats } from '@/components/common/stats';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { ActiveExercises } from '@/components/workout/active/active-exercises';
import { ElapsedTime } from '@/components/workout/active/clock';
import { RestPanel } from '@/components/workout/active/rest-panel';
import { SetKeyboardBar } from '@/components/workout/active/set-keyboard';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { formatVolume } from '@/lib/format';
import { minimizeWorkout, openFinishWorkout } from '@/lib/navigation';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';

export default function ActiveWorkoutScreen() {
  const { top } = useScreenInsets();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: top, paddingBottom: Platform.OS === 'android' ? keyboardHeight : 0 }}>
      <View className="flex-row justify-between px-4">
        <IconButton
          icon="chevron-down"
          strokeWidth={2.4}
          label="Minimizar treino"
          onPress={minimizeWorkout}
        />
        <Button size="header" label="Concluir" onPress={openFinishWorkout} />
      </View>

      <Totals />
      <ActiveExercises />
      <RestPanel />
      <SetKeyboardBar />
    </View>
  );
}

function Totals() {
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const { sets, totalSets, volume } = useActiveWorkoutStore(useShallow(selectTotals));

  return (
    <Stats
      className="p-4"
      items={[
        { label: 'Tempo', value: startedAt && <ElapsedTime startedAt={startedAt} /> },
        { label: 'Volume', value: formatVolume(volume) },
        { label: 'Séries', value: `${sets}/${totalSets}` },
      ]}
    />
  );
}
