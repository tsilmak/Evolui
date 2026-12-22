import * as Haptics from 'expo-haptics';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  clamp,
  FadeIn,
  FadeOut,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withDecay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import Ionicons from '@/components/common/ionicons';
import { TransitionView } from '@/components/common/transition-view';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import type { Exercise } from '@/store/types';

const ROW_HEIGHT = 72;
const PADDING = 12;
const DURATION = 180;
const EDGE = 80;
const SCROLL_SPEED = 0.6;

const OpenReorderContext = createContext<(index: number) => void>(() => {});

export const useOpenReorder = () => useContext(OpenReorderContext);

type Layout = { viewport: number; maxScroll: number };

type ExerciseReorderProps = {
  exercises: Exercise[];
  onMove: (from: number, to: number) => void;
  top?: number;
  children: ReactNode;
};

export function ExerciseReorder({ exercises, onMove, top = 0, children }: ExerciseReorderProps) {
  const scroll = useSharedValue(0);
  const [origin, setOrigin] = useState<number | null>(null);
  const [from, setFrom] = useState<number | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  const open = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setOrigin(index);
  };

  const close = () => {
    setOrigin(null);
    setLayout(null);
    setFrom(null);
  };

  const beginDrag = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setFrom(index);
  };

  const drop = (fromIndex: number, to: number) => {
    if (to !== fromIndex) onMove(fromIndex, to);
    setFrom(null);
  };

  const measure = ({ nativeEvent }: LayoutChangeEvent) => {
    if (origin === null) return;
    const viewport = nativeEvent.layout.height - PADDING * 2;
    const maxScroll = Math.max(0, exercises.length * ROW_HEIGHT - viewport);
    scroll.set(clamp(origin * ROW_HEIGHT + ROW_HEIGHT / 2 - viewport / 2, 0, maxScroll));
    setLayout({ viewport, maxScroll });
  };

  return (
    <OpenReorderContext value={open}>
      {children}
      {origin !== null && (
        <TransitionView
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(150)}
          style={[StyleSheet.absoluteFill, { top }]}>
          <View className="flex-1 bg-background">
            <View className="border-border border-b">
              <View
                className="flex-row items-center justify-between py-2 pl-4 pr-3"
                style={centered(PAGE_WIDTH.form)}>
                <Text className="text-muted-foreground">Arrasta para mudar a ordem</Text>
                <Button size="sm" className="rounded-full px-4" onPress={close}>
                  <Text>Concluído</Text>
                </Button>
              </View>
            </View>
            <View
              className="flex-1 overflow-hidden"
              style={centered(PAGE_WIDTH.form)}
              onLayout={measure}>
              {layout && (
                <ReorderRows
                  exercises={exercises}
                  from={from}
                  layout={layout}
                  scroll={scroll}
                  onDragStart={beginDrag}
                  onDrop={drop}
                />
              )}
            </View>
          </View>
        </TransitionView>
      )}
    </OpenReorderContext>
  );
}

type RowsProps = {
  exercises: Exercise[];
  from: number | null;
  layout: Layout;
  scroll: SharedValue<number>;
  onDragStart: (index: number) => void;
  onDrop: (from: number, to: number) => void;
};

function ReorderRows({
  exercises,
  from,
  layout: { viewport, maxScroll },
  scroll,
  onDragStart,
  onDrop,
}: RowsProps) {
  const maxTop = (exercises.length - 1) * ROW_HEIGHT;
  const finger = useSharedValue(0);
  const grab = useSharedValue(0);
  const active = useSharedValue(false);
  const dropping = useSharedValue(false);
  const dropTop = useSharedValue(0);
  const scrollStart = useSharedValue(0);

  const dragTop = useDerivedValue(() =>
    dropping.get() ? dropTop.get() : clamp(finger.get() + scroll.get() - grab.get(), 0, maxTop)
  );
  const hover = useDerivedValue(() => Math.round(dragTop.get() / ROW_HEIGHT));

  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (!active.get() || dropping.get() || !maxScroll) return;
    const y = finger.get();
    const bottomEdge = viewport - EDGE;
    let depth = 0;
    if (y < EDGE) depth = y - EDGE;
    else if (y > bottomEdge) depth = y - bottomEdge;
    if (!depth) return;
    const step = (clamp(depth, -EDGE, EDGE) / EDGE) * SCROLL_SPEED * (timeSincePreviousFrame ?? 16);
    scroll.set(clamp(scroll.get() + step, 0, maxScroll));
  });

  useAnimatedReaction(
    () => hover.get(),
    (next, prev) => {
      if (from !== null && prev !== null && next !== prev) scheduleOnRN(Haptics.selectionAsync);
    }
  );

  useAnimatedReaction(
    () => active.get(),
    (isActive) => {
      if (isActive) {
        dropping.set(false);
        cancelAnimation(scroll);
        return;
      }
      if (from === null || dropping.get()) return;
      const to = hover.get();
      dropTop.set(dragTop.get());
      dropping.set(true);
      dropTop.set(
        withTiming(to * ROW_HEIGHT, { duration: DURATION }, () => scheduleOnRN(onDrop, from, to))
      );
    }
  );

  const scrollGesture = usePanGesture({
    enabled: maxScroll > 0,
    activeOffsetY: [-8, 8],
    onActivate: () => {
      'worklet';
      cancelAnimation(scroll);
      scrollStart.set(scroll.get());
    },
    onUpdate: (e) => {
      'worklet';
      scroll.set(clamp(scrollStart.get() - e.translationY, 0, maxScroll));
    },
    onDeactivate: (e) => {
      'worklet';
      scroll.set(withDecay({ velocity: -e.velocityY, clamp: [0, maxScroll] }));
    },
  });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -scroll.get() }],
  }));

  return (
    <GestureDetector gesture={scrollGesture}>
      <View style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[{ position: 'absolute', top: PADDING, left: 0, right: 0 }, containerStyle]}>
          {exercises.map((exercise, index) => (
            <ReorderRow
              key={exercise.id}
              exercise={exercise}
              index={index}
              from={from}
              finger={finger}
              grab={grab}
              scroll={scroll}
              active={active}
              hover={hover}
              dragTop={dragTop}
              onDragStart={onDragStart}
            />
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

type RowProps = {
  exercise: Exercise;
  index: number;
  from: number | null;
  finger: SharedValue<number>;
  grab: SharedValue<number>;
  scroll: SharedValue<number>;
  active: SharedValue<boolean>;
  hover: SharedValue<number>;
  dragTop: SharedValue<number>;
  onDragStart: (index: number) => void;
};

function ReorderRow({
  exercise,
  index,
  from,
  finger,
  grab,
  scroll,
  active,
  hover,
  dragTop,
  onDragStart,
}: RowProps) {
  const dragged = index === from;
  const offset = useSharedValue(index * ROW_HEIGHT);
  const start = useSharedValue(0);

  const handle = usePanGesture({
    activateAfterLongPress: 150,
    onActivate: (e) => {
      'worklet';
      grab.set(e.y);
      start.set(index * ROW_HEIGHT - scroll.get() + e.y - e.translationY);
      finger.set(start.get() + e.translationY);
      active.set(true);
      scheduleOnRN(onDragStart, index);
    },
    onUpdate: (e) => {
      'worklet';
      finger.set(start.get() + e.translationY);
    },
    onFinalize: () => {
      'worklet';
      active.set(false);
    },
  });

  useAnimatedReaction(
    () => {
      const h = hover.get();
      if (from === null) return index;
      if (index === from) return h;
      if (index > from && index <= h) return index - 1;
      if (index < from && index >= h) return index + 1;
      return index;
    },
    (slot, prev) => {
      offset.set(
        prev === null ? slot * ROW_HEIGHT : withTiming(slot * ROW_HEIGHT, { duration: DURATION })
      );
    }
  );

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: dragged ? dragTop.get() : offset.get() },
      { scale: withTiming(dragged ? 1.03 : 1, { duration: DURATION }) },
    ],
  }));

  return (
    <Animated.View
      style={[
        { position: 'absolute', left: 0, right: 0, height: ROW_HEIGHT, zIndex: dragged ? 1 : 0 },
        style,
      ]}>
      <GestureDetector gesture={handle}>
        <View className="mx-2 flex-1 flex-row items-center gap-3 pl-2">
          {dragged && (
            <View className="border-border absolute inset-0 rounded-xl border bg-card shadow-lg shadow-black/20" />
          )}
          <ExerciseImage uri={exercise.imgURL} />
          <Text className="flex-1 text-xl font-semibold text-primary" numberOfLines={1}>
            {exercise.name}
          </Text>
          <View className="w-14 items-center">
            <Ionicons name="reorder-three" size={26} className="text-muted-foreground" />
          </View>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}
