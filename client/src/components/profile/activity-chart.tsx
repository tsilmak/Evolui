import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { OptionsMenu } from '@/components/common/options-menu';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import {
  formatDayMonth,
  formatDecimal,
  formatDuration,
  formatNumber,
  formatShortMonth,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { WeekSummary } from '@/store/history';

type Metric = {
  value: (week: WeekSummary) => number;
  format: (value: number) => [value: string, unit: string];
  axis: (value: number) => string;
  steps: number[];
};

const METRICS = {
  Volume: {
    value: (week) => week.volume,
    format: (kg) => [formatNumber(kg), 'kg'],
    axis: (kg) => (kg < 1000 ? String(kg) : `${formatDecimal(kg / 1000)}k`),
    steps: [100, 250, 500, 1000, 2500, 5000, 7500, 10000, 15000, 25000, 50000],
  },
  Duração: {
    value: (week) => week.durationSeconds / 60,
    format: (minutes) => (minutes ? [formatDuration(minutes * 60), ''] : ['0', 'min']),
    axis: (minutes) => (minutes < 60 ? `${minutes}m` : `${formatDecimal(minutes / 60)}h`),
    steps: [15, 30, 60, 90, 120, 180, 240, 300, 450, 600],
  },
  Treinos: {
    value: (week) => week.workouts,
    format: (count) => [String(count), count === 1 ? 'treino' : 'treinos'],
    axis: String,
    steps: [1, 2, 3, 4, 5, 10],
  },
} satisfies Record<string, Metric>;

type MetricName = keyof typeof METRICS;

const METRIC_NAMES = Object.keys(METRICS) as MetricName[];

export function ActivityChart({ weeks }: { weeks: WeekSummary[] }) {
  const [metricName, setMetricName] = useState<MetricName>('Volume');
  const [selected, setSelected] = useState(weeks.length - 1);

  const metric: Metric = METRICS[metricName];
  const values = weeks.map(metric.value);
  const highest = Math.max(...values);
  const step = metric.steps.find((s) => s * 2 >= highest) ?? Math.ceil(highest / 2);

  const nameOf = (index: number) =>
    index === weeks.length - 1
      ? 'Esta semana'
      : `Semana de ${formatDayMonth(weeks[index].weekStart)}`;
  const monthOf = (index: number) => formatShortMonth(weeks[index].weekStart);
  const [value, unit] = metric.format(values[selected]);

  return (
    <Card className="p-4">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-base font-semibold text-muted">{nameOf(selected)}</Text>
          <View className="flex-row items-baseline gap-1">
            <Text className="text-4xl font-bold leading-[39px]">{value}</Text>
            <Text className="font-semibold text-muted">{unit}</Text>
          </View>
        </View>
        <OptionsMenu
          label={`Mudar o gráfico: ${metricName}`}
          width={200}
          className="h-9 flex-row items-center gap-[5px] rounded-full bg-fill pl-3.5 pr-3"
          options={METRIC_NAMES.map((name) => ({
            title: name,
            selected: name === metricName,
            onPress: () => setMetricName(name),
          }))}>
          <Text className="text-base font-semibold">{metricName}</Text>
          <Icon name="chevron-down" size={14} strokeWidth={3} color="muted" />
        </OptionsMenu>
      </View>

      <View className="mt-[26px] h-[124px]">
        {[2, 1, 0].map((line) => (
          <View
            key={line}
            className="absolute inset-x-0 h-4 flex-row items-center"
            style={{ top: 92 - line * 50 }}>
            <View className="h-px flex-1 bg-separator" />
            <Text className="w-[30px] text-right text-xs text-muted">
              {metric.axis(line * step)}
            </Text>
          </View>
        ))}

        <View className="mr-[34px] h-[100px] flex-row gap-[7px] md:gap-4">
          {weeks.map(({ weekStart }, index) => {
            const isLast = index === weeks.length - 1;
            const startsMonth =
              index === 0 ? monthOf(0) === monthOf(1) : monthOf(index) !== monthOf(index - 1);

            return (
              <Pressable
                key={weekStart}
                className="flex-1 justify-end active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel={`${nameOf(index)}: ${metric.format(values[index]).join(' ')}`}
                onPress={() => setSelected(index)}>
                <View
                  className={cn('rounded-t-[5px]', index === selected ? 'bg-primary' : 'bg-bar')}
                  style={{ height: `${(values[index] / (step * 2)) * 100}%` }}
                />
                {startsMonth && (
                  <Text
                    className={cn(
                      'absolute -bottom-6 w-10 text-xs text-muted',
                      isLast && 'left-1/2 -ml-5 text-center'
                    )}>
                    {monthOf(index)}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </Card>
  );
}
