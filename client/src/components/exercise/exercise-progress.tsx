import { Fragment, useState } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { ProgressChart } from '@/components/exercise/progress-chart';
import { Card, Separator, Skeleton } from '@/components/ui/card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Heading, Text } from '@/components/ui/text';
import { formatDecimal, formatMonth, formatSets, formatShortDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ExerciseSession } from '@/store/exercises';
import type { SetValues } from '@/store/types';

const PERIODS = [
  { value: '3', label: '3 meses' },
  { value: '6', label: '6 meses' },
  { value: 'all', label: 'Tudo' },
] as const;

type Period = (typeof PERIODS)[number]['value'];
type Unit = 'kg' | 'reps';

const FIRST_SESSIONS = 5;
const MORE_SESSIONS = 10;

type ExerciseProgressProps = {
  sessions: ExerciseSession[] | null;
  error: string | null;
  onRetry: () => void;
};

export function ExerciseProgress({ sessions, error, onRetry }: ExerciseProgressProps) {
  if (!sessions && error) {
    return (
      <EmptyState
        className="pt-40"
        title="Não foi possível carregar o histórico"
        action={{ label: 'Tentar novamente', onPress: onRetry }}
      />
    );
  }

  if (!sessions) return <ProgressSkeleton />;

  if (sessions.length === 0) {
    return (
      <EmptyState
        className="pt-40"
        title="Ainda não fizeste este exercício"
        text="O teu histórico vai aparecer aqui."
      />
    );
  }

  const best = bestSet(sessions);
  const unit = best.kg ? 'kg' : 'reps';

  return (
    <>
      {best[unit] > 0 && <ProgressCard sessions={sessions} unit={unit} />}
      <SessionList sessions={sessions} unit={unit} />
    </>
  );
}

function ProgressCard({ sessions, unit }: { sessions: ExerciseSession[]; unit: Unit }) {
  const [period, setPeriod] = useState<Period>(() => shortestPeriod(sessions));

  const shown = sessionsIn(sessions, period);
  const best = bestSet(shown);
  const points = shown
    .map((session) => ({ date: session.date, value: bestSet([session])[unit] }))
    .reverse();
  const gain = points.length > 0 ? points[points.length - 1].value - points[0].value : 0;

  return (
    <Card className="p-4">
      <View className="flex-row justify-between">
        <View>
          <Text className="text-base font-semibold text-muted">Melhor série</Text>
          <Text className="text-4xl font-bold leading-[39px]">
            {formatDecimal(best[unit])}
            <Text className="font-semibold text-muted">
              {unit === 'kg' ? ` kg × ${best.reps}` : ' reps'}
            </Text>
          </Text>
        </View>
        {gain !== 0 && (
          <View className="items-end pt-0.5">
            <Text className="font-semibold">{formatChange(gain, unit)}</Text>
            <Text className="text-sm text-muted">desde {formatMonth(points[0].date)}</Text>
          </View>
        )}
      </View>

      <View className="mb-3.5 mt-2">
        <ProgressChart points={points} unit={unit} />
      </View>

      <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />
    </Card>
  );
}

function SessionList({ sessions, unit }: { sessions: ExerciseSession[]; unit: Unit }) {
  const [shown, setShown] = useState(FIRST_SESSIONS);

  return (
    <View className="gap-2.5">
      <Heading>Histórico</Heading>
      <Card>
        {sessions.slice(0, shown).map((session, index) => (
          <Fragment key={index}>
            {index > 0 && <Separator inset={16} />}
            <SessionRow session={session} previous={sessions[index + 1]} unit={unit} />
          </Fragment>
        ))}
        {sessions.length > shown && (
          <>
            <Separator inset={16} />
            <Pressable
              className="h-[52px] items-center justify-center active:bg-fill"
              accessibilityRole="button"
              onPress={() => setShown(shown + MORE_SESSIONS)}>
              <Text className="text-primary">Carregar mais</Text>
            </Pressable>
          </>
        )}
      </Card>
    </View>
  );
}

type SessionRowProps = { session: ExerciseSession; previous?: ExerciseSession; unit: Unit };

function SessionRow({ session, previous, unit }: SessionRowProps) {
  const value = bestSet([session])[unit];
  const change = previous ? value - bestSet([previous])[unit] : 0;

  return (
    <View className="min-h-[62px] flex-row items-center gap-3 px-4 py-2">
      <View className="flex-1">
        <Text className="font-semibold">{formatShortDate(session.date)}</Text>
        <Text className="text-base text-muted">{formatSets(session.sets)}</Text>
      </View>
      <View className="items-end">
        {value > 0 && (
          <Text className="font-semibold">
            {formatDecimal(value)} {unit}
          </Text>
        )}
        {change !== 0 && (
          <Text className={cn('text-base', change > 0 ? 'font-medium' : 'text-muted')}>
            {formatChange(change, unit)}
          </Text>
        )}
      </View>
    </View>
  );
}

export function ProgressSkeleton() {
  return (
    <View className="gap-[18px]" aria-label="A carregar o progresso" aria-busy>
      <Card className="px-4 pb-4 pt-[18px]">
        <View className="flex-row justify-between">
          <View className="gap-[9px]">
            <Skeleton className="h-3 w-[88px]" />
            <Skeleton className="h-[26px] w-28" />
          </View>
          <View className="items-end gap-2">
            <Skeleton className="w-[62px]" />
            <Skeleton className="h-[11px] w-[84px]" />
          </View>
        </View>
        <Skeleton className="my-[18px] h-[150px] rounded-[14px]" />
        <Skeleton className="h-[42px] rounded-full" />
      </Card>

      <View className="gap-2.5">
        <Heading>Histórico</Heading>
        <Card>
          {Array.from({ length: 5 }, (_, index) => (
            <Fragment key={index}>
              {index > 0 && <Separator inset={16} />}
              <View className="h-[62px] flex-row items-center justify-between px-4">
                <View className="gap-2">
                  <Skeleton className="h-[15px] w-[66px]" />
                  <Skeleton className="h-3 w-24" />
                </View>
                <Skeleton className="h-[15px] w-[54px]" />
              </View>
            </Fragment>
          ))}
        </Card>
      </View>
    </View>
  );
}

function bestSet(sessions: ExerciseSession[]) {
  return sessions
    .flatMap((session) => session.sets)
    .reduce<SetValues>((best, set) => (isBetter(set, best) ? set : best), { kg: 0, reps: 0 });
}

function isBetter(a: SetValues, b: SetValues) {
  return a.kg > b.kg || (a.kg === b.kg && a.reps > b.reps);
}

function sessionsIn(sessions: ExerciseSession[], period: Period) {
  if (period === 'all') return sessions;
  const start = new Date();
  start.setMonth(start.getMonth() - Number(period));
  return sessions.filter((session) => new Date(session.date) >= start);
}

function shortestPeriod(sessions: ExerciseSession[]): Period {
  const period = PERIODS.find(({ value }) => sessionsIn(sessions, value).length > 1);
  return period?.value ?? 'all';
}

function formatChange(change: number, unit: Unit) {
  const rounded = Math.round(Math.abs(change) * 100) / 100;
  return `${change > 0 ? '+' : '−'}${formatDecimal(rounded)} ${unit}`;
}
