import { Fragment, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { useColors } from '@/hooks/use-colors';
import { formatDecimal, formatShortDate, formatShortMonth } from '@/lib/format';

const HEIGHT = 176;
const TOP = 24;
const BOTTOM = 140;
const AXIS_WIDTH = 32;
const FIRST_X = 8;
const LAST_MARGIN = 12;
const MONTH_GAP = 40;
const DOT_GAP = 12;
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500];

type Point = { date: string; value: number };

export function ProgressChart({ points, unit }: { points: Point[]; unit: string }) {
  const colors = useColors();
  const [width, setWidth] = useState(0);

  if (points.length === 0) {
    return (
      <View className="items-center justify-center" style={{ height: HEIGHT }}>
        <Text className="text-base text-muted">Sem treinos neste período.</Text>
      </View>
    );
  }

  const { bottom, step } = getScale(points.map((point) => point.value));
  const start = new Date(points[0].date).getTime();
  const end = new Date(points[points.length - 1].date).getTime();
  const plotWidth = width - AXIS_WIDTH;

  const yOf = (value: number) => BOTTOM - ((value - bottom) / (step * 2)) * (BOTTOM - TOP);
  const xOf = (date: string) =>
    FIRST_X +
    ((new Date(date).getTime() - start) / (end - start || 1)) * (plotWidth - FIRST_X - LAST_MARGIN);

  const dots = points.map(({ date, value }) => ({ date, x: xOf(date), y: yOf(value) }));
  const last = dots[dots.length - 1];
  const hasRoomForDots = dots.length * DOT_GAP <= plotWidth;

  return (
    <View
      className="web:font-sans"
      style={{ height: HEIGHT }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={describe(points, unit)}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          {[bottom, bottom + step, bottom + step * 2].map((value) => (
            <Fragment key={value}>
              <Line
                x1={0}
                x2={plotWidth}
                y1={yOf(value)}
                y2={yOf(value)}
                stroke={colors.separator}
              />
              <SvgText
                x={width}
                y={yOf(value) + 4}
                fontSize={12}
                fill={colors.muted}
                textAnchor="end">
                {value}
              </SvgText>
            </Fragment>
          ))}

          {getMonths(dots).map(({ x, month }, index) => (
            <Fragment key={x}>
              <Line
                x1={x}
                x2={x}
                y1={TOP - 10}
                y2={BOTTOM + 10}
                stroke={colors.separator}
                strokeDasharray="2 3"
              />
              <SvgText
                x={x}
                y={HEIGHT - 8}
                fontSize={12}
                fill={colors.muted}
                textAnchor={index === 0 ? 'start' : 'middle'}>
                {month}
              </SvgText>
            </Fragment>
          ))}

          <Polyline
            points={dots.map(({ x, y }) => `${x},${y}`).join(' ')}
            fill="none"
            stroke={colors.primary}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {hasRoomForDots &&
            dots.map(({ x, y }, index) => (
              <Circle
                key={index}
                cx={x}
                cy={y}
                r={4.5}
                fill={colors.card}
                stroke={colors.primary}
                strokeWidth={2.5}
              />
            ))}
          <Circle cx={last.x} cy={last.y} r={5.75} fill={colors.primary} />
        </Svg>
      )}
    </View>
  );
}

function getScale(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const bottomFor = (step: number) => Math.max(0, Math.ceil(min / step) - 1) * step;
  const step = STEPS.find((s) => bottomFor(s) + s * 2 >= max) ?? Math.ceil(max / 2);
  return { bottom: bottomFor(step), step };
}

function getMonths(dots: { date: string; x: number }[]) {
  const months: { x: number; month: string }[] = [];
  for (const { date, x } of dots) {
    const month = formatShortMonth(date);
    const previous = months.at(-1);
    if (!previous || (previous.month !== month && x - previous.x >= MONTH_GAP)) {
      months.push({ x, month });
    }
  }
  return months;
}

function describe(points: Point[], unit: string) {
  const [first, last] = [points[0], points[points.length - 1]].map(
    ({ date, value }) => `${formatDecimal(value)} ${unit} a ${formatShortDate(date)}`
  );
  return `Progresso: de ${first} até ${last}`;
}
