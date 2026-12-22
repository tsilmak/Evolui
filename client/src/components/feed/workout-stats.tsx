import { View } from 'react-native';

import { Stat } from '@/components/common/stat';
import { formatDuration, formatVolume } from '@/lib/format';
import { cn } from '@/lib/utils';

type Totals = { durationSeconds: number; volume: number; sets: number };

export function WorkoutStats({ workout, className }: { workout: Totals; className?: string }) {
  return (
    <View className={cn('flex-row gap-8', className)}>
      <Stat label="Tempo" value={formatDuration(workout.durationSeconds)} />
      {workout.volume > 0 && <Stat label="Volume" value={formatVolume(workout.volume)} />}
      <Stat label="Séries" value={String(workout.sets)} />
    </View>
  );
}
