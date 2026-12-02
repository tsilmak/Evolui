import { View } from 'react-native';

import { Stat } from '@/components/common/stat';
import { Text } from '@/components/ui/text';
import { formatSet } from '@/lib/format';
import type { ExerciseSession } from '@/store/exercises';
import type { SetValues } from '@/store/types';

const STAT_BOX = {
  className: 'flex-1 gap-1 rounded-xl bg-muted p-3',
  valueClassName: 'text-lg',
};
const SHOWN_SESSIONS = 10;

export function ExerciseHistory({ sessions }: { sessions: ExerciseSession[] }) {
  if (!sessions.length) {
    return (
      <Text className="text-muted-foreground">
        Ainda não fizeste este exercício. Quando o fizeres, o teu histórico aparece aqui.
      </Text>
    );
  }

  const best = sessions
    .flatMap((session) => session.sets)
    .reduce((top, set) => (isBetter(set, top) ? set : top));
  const workouts = new Set(sessions.map((session) => session.workoutId)).size;

  return (
    <View className="gap-4">
      <View className="flex-row gap-2">
        <Stat label="Melhor série" value={formatSet(best)} {...STAT_BOX} />
        <Stat label="Sessões" value={String(workouts)} {...STAT_BOX} />
      </View>

      {sessions.slice(0, SHOWN_SESSIONS).map((session, sessionIndex) => (
        <View key={sessionIndex} className="gap-2 rounded-xl border border-border bg-card p-4">
          <Text className="font-semibold capitalize">{formatDate(session.date)}</Text>
          {session.sets.map((set, index) => (
            <View key={index} className="flex-row justify-between">
              <Text className="text-muted-foreground">Série {index + 1}</Text>
              <Text className="font-medium">{formatSet(set)}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-PT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function isBetter(a: SetValues, b: SetValues) {
  return a.kg > b.kg || (a.kg === b.kg && a.reps > b.reps);
}
