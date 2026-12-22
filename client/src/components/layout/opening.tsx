import { usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cubicBezier,
  Easing,
  FadeOut,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type CSSAnimationProperties,
} from 'react-native-reanimated';
import Svg, { G, Mask, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { TransitionView } from '@/components/common/transition-view';
import { useColors } from '@/hooks/use-colors';
import { letter, pen, word } from '@/lib/logo.json';
import { useAuthStore } from '@/store/auth';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const MARK_SIZE = 132;
const WORD_WIDTH = 137;
const START = 200;
const END = 2500;

const easeMark = Easing.bezierFn(0.6, 0, 0.15, 1);
const easeWord = Easing.bezierFn(0.2, 0.75, 0.15, 1);

const PULSE: CSSAnimationProperties = {
  animationName: {
    '0%, 75%, 100%': { transform: [{ scale: 1 }] },
    '37%': { transform: [{ scale: 0.6 }] },
  },
  animationDuration: 800,
  animationIterationCount: 'infinite',
  animationTimingFunction: cubicBezier(0.42, 0, 0.58, 1),
};

export function Opening({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const loading = useAuthStore((s) => s.status === 'loading');
  const [animated] = useState(pathname === '/');
  const [drawn, setDrawn] = useState(!animated);
  const [covered, setCovered] = useState(true);

  if (covered && drawn && !loading && pathname !== '/') setCovered(false);

  return (
    <>
      {drawn && children}
      {covered && (
        <TransitionView
          style={StyleSheet.absoluteFill}
          exiting={animated ? FadeOut.delay(200) : undefined}>
          <Pressable
            className="flex-1 items-center justify-center bg-background pb-[60px]"
            accessibilityRole="button"
            accessibilityLabel="Evolui: continuar"
            onPress={() => setDrawn(true)}>
            {animated && <LogoDrawing drawn={drawn} setDrawn={setDrawn} />}
          </Pressable>
        </TransitionView>
      )}
    </>
  );
}

type LogoDrawingProps = { drawn: boolean; setDrawn: (drawn: boolean) => void };

function LogoDrawing({ drawn, setDrawn }: LogoDrawingProps) {
  const { foreground } = useColors();
  const time = useSharedValue(START);

  useEffect(() => {
    time.set(
      withTiming(END, { duration: END - START, easing: Easing.linear }, () =>
        scheduleOnRN(setDrawn, true)
      )
    );
  }, [time, setDrawn]);

  const progress = (from: number, to: number) => {
    'worklet';
    return interpolate(time.get(), [from, to], [0, 1], 'clamp');
  };

  const penProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(time.get(), pen.times, pen.remaining, 'clamp'),
  }));
  const dotStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(time.get(), pen.times, pen.x, 'clamp') },
      { translateY: interpolate(time.get(), pen.times, pen.y, 'clamp') },
      {
        scale: interpolate(
          time.get(),
          [...pen.times, 1370, 1550],
          [...pen.scale, 1.22, 1],
          'clamp'
        ),
      },
    ],
  }));
  const rippleStyle = useAnimatedStyle(() => ({
    opacity: time.get() < 1250 ? 0 : 0.35 * (1 - progress(1250, 1800)),
    transform: [{ scale: 1 + 2 * progress(1250, 1800) }],
  }));
  const markStyle = useAnimatedStyle(() => {
    const moved = easeMark(progress(1550, 2150));
    return {
      transform: [
        { translateX: -66 * moved },
        { translateY: 2.5 * moved },
        { scale: 1 - 0.732 * moved },
      ],
    };
  });
  const wordStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (easeWord(progress(1860, END)) - 1) * WORD_WIDTH * 1.04 }],
  }));

  return (
    <View className="size-[132px]">
      <View className="absolute left-4 top-[31px] h-[62px] w-[137px] overflow-hidden">
        <Animated.View style={wordStyle}>
          <Svg width={WORD_WIDTH} height={62}>
            <G transform="translate(3.92 54) scale(0.066)">
              <Path d={word} fill={foreground} />
            </G>
          </Svg>
        </Animated.View>
      </View>

      <Animated.View style={markStyle}>
        <Svg width={MARK_SIZE} height={MARK_SIZE} viewBox="-53 -53 106 106">
          <Mask id="drawn" maskUnits="userSpaceOnUse" x={-60} y={-60} width={120} height={120}>
            <AnimatedPath
              d={pen.path}
              fill="none"
              stroke="white"
              strokeWidth={24.4}
              strokeDasharray={[266.2, 400]}
              animatedProps={penProps}
            />
          </Mask>
          <Path d={letter} fill={foreground} mask="url(#drawn)" />
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Animated.View style={dotStyle}>
            <View className="size-[47px] items-center justify-center rounded-full bg-background">
              <Animated.View style={rippleStyle}>
                <View className="size-[35px] rounded-full bg-primary" />
              </Animated.View>
              <View className="absolute">
                <Animated.View style={drawn && PULSE}>
                  <View className="size-[35px] rounded-full bg-primary" />
                </Animated.View>
              </View>
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}
