import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { Text } from '@/components/ui/text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDecimal, formatDuration, formatShortDate, formatVolume, plural } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { WeekSummary } from '@/store/history';

type Metric = {
  value: (week: WeekSummary) => number;
  format: (week: WeekSummary) => string;
  axis: (value: number) => string;
  steps: number[];
};

const METRICS: Record<string, Metric> = {
  Duração: {
    value: (week) => Math.round(week.durationSeconds / 60),
    format: (week) => (week.durationSeconds ? formatDuration(week.durationSeconds) : '0 min'),
    axis: (minutes) => (minutes < 60 ? `${minutes} min` : `${formatDecimal(minutes / 60)} h`),
    steps: [15, 30, 60, 90, 120, 180, 240, 360, 480, 600],
  },
  Volume: {
    value: (week) => Math.round(week.volume),
    format: (week) => formatVolume(week.volume),
    axis: (kg) => (kg < 1000 ? String(kg) : `${formatDecimal(kg / 1000)}k`),
    steps: [100, 200, 500, 1000, 1500, 2000, 2500, 5000, 7500, 10000, 15000, 25000, 50000],
  },
  Treinos: {
    value: (week) => week.workouts,
    format: (week) => plural(week.workouts, 'treino', 'treinos'),
    axis: String,
    steps: [1, 2, 3, 5, 10, 20],
  },
};

const METRIC_NAMES = Object.keys(METRICS);
const SECTIONS = 3;
const Y_AXIS_WIDTH = 52;
const LABEL_EVERY = 4;

const COLORS = {
  light: {
    bar: '#bfdbfe',
    selected: '#2563eb',
    gradient: '#60a5fa',
    text: '#737373',
    rule: '#e5e5e5',
  },
  dark: {
    bar: '#1e3a8a',
    selected: '#3b82f6',
    gradient: '#93c5fd',
    text: '#a1a1a1',
    rule: '#262626',
  },
};

export function ActivityChart({ weeks }: { weeks: WeekSummary[] }) {
  const colors = COLORS[useColorScheme()];
  const [metricName, setMetricName] = useState(METRIC_NAMES[0]);
  const [selected, setSelected] = useState(weeks.length - 1);
  const [width, setWidth] = useState(0);

  const metric = METRICS[metricName];
  const week = weeks[selected] ?? weeks[weeks.length - 1];
  const values = weeks.map(metric.value);
  const step = axisStepFor(metric, Math.max(...values));
  const slot = (width - Y_AXIS_WIDTH) / weeks.length;
  const barWidth = slot * 0.6;
  const spacing = slot - barWidth;

  const data = values.map((value, index) => ({
    value,
    frontColor: index === selected ? colors.selected : colors.bar,
    gradientColor: index === selected ? colors.gradient : colors.bar,
  }));
  const labels = weeks
    .map((item, index) => ({ index, text: formatShortDate(item.weekStart) }))
    .filter(({ index }) => (weeks.length - 1 - index) % LABEL_EVERY === 0);

  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-sm text-muted-foreground">
            {selected === weeks.length - 1
              ? 'Esta semana'
              : `Semana de ${formatShortDate(week.weekStart)}`}
          </Text>
          <Text className="text-3xl font-bold">{metric.format(week)}</Text>
        </View>
        <Text className="text-sm text-muted-foreground">Últimas {weeks.length} semanas</Text>
      </View>

      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ minHeight: 190 }}>
        {width > 0 && (
          <>
            <BarChart
              key={`${metricName}-${step}`}
              data={data}
              width={width - Y_AXIS_WIDTH}
              height={150}
              barWidth={barWidth}
              spacing={spacing}
              initialSpacing={spacing / 2}
              endSpacing={spacing / 2}
              noOfSections={SECTIONS}
              stepValue={step}
              maxValue={step * SECTIONS}
              formatYLabel={(label) => metric.axis(Number(label))}
              yAxisLabelWidth={Y_AXIS_WIDTH}
              yAxisTextStyle={{ color: colors.text, fontSize: 14 }}
              yAxisThickness={0}
              xAxisThickness={0}
              xAxisLabelsHeight={0}
              rulesType="dashed"
              rulesColor={colors.rule}
              barBorderTopLeftRadius={6}
              barBorderTopRightRadius={6}
              showGradient
              disableScroll
              isAnimated
              onPress={(_: unknown, index: number) => setSelected(index)}
            />
            <View className="h-5">
              {labels.map(({ index, text }) => (
                <Text
                  key={index}
                  className="absolute top-1 w-14 text-center text-sm text-muted-foreground"
                  style={{ left: Y_AXIS_WIDTH + (index + 0.5) * slot - 28 }}>
                  {text}
                </Text>
              ))}
            </View>
          </>
        )}
      </View>

      <View className="flex-row gap-2">
        {METRIC_NAMES.map((name) => (
          <Pressable
            key={name}
            className={cn(
              'flex-1 items-center rounded-full py-2 active:opacity-70',
              name === metricName ? 'bg-primary' : 'bg-muted web:hover:bg-accent'
            )}
            accessibilityRole="tab"
            aria-selected={name === metricName}
            onPress={() => setMetricName(name)}>
            <Text
              className={cn(
                'text-sm font-medium',
                name === metricName ? 'text-primary-foreground' : 'text-foreground'
              )}>
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function axisStepFor(metric: Metric, max: number) {
  return (
    metric.steps.find((step) => step * SECTIONS >= max) ?? metric.steps[metric.steps.length - 1]
  );
}
