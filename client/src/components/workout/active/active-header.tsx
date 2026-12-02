import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { Stat } from '@/components/common/stat';
import { ElapsedTime } from '@/components/workout/active/clock';
import { formatVolume } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';

export function ActiveHeader() {
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const { sets, totalSets, volume } = useActiveWorkoutStore(useShallow(selectTotals));

  if (startedAt === null) return null;

  return (
    <View className="border-b-[0.5px] border-border">
      <View className="flex-row py-1.5 pl-5 pr-9" style={centered(PAGE_WIDTH.form)}>
        <Stat
          label="Tempo"
          value={<ElapsedTime startedAt={startedAt} />}
          className="flex-1 items-start gap-1"
          valueClassName="text-lg"
        />
        <Stat
          label="Volume"
          value={formatVolume(volume)}
          className="flex-1 items-center gap-1"
          valueClassName="text-lg"
        />
        <Stat
          label="Séries"
          value={`${sets}/${totalSets}`}
          className="flex-1 items-end gap-1"
          valueClassName="text-lg"
        />
      </View>
    </View>
  );
}
