import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { IconButton } from '@/components/ui/icon-button';
import { Heading } from '@/components/ui/text';
import { useColors } from '@/hooks/use-colors';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { closeScreen } from '@/lib/navigation';

export const HEADER_HEIGHT = 44;
const FADE = 20;

type HeaderProps = {
  title?: string;
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  scrollY: SharedValue<number>;
  titleOnScroll?: boolean;
  fadeFrom?: number;
};

export function Header({
  title,
  left,
  center,
  right,
  scrollY,
  titleOnScroll = false,
  fadeFrom = 0,
}: HeaderProps) {
  const { top } = useScreenInsets();
  const { background } = useColors();
  const height = top + HEADER_HEIGHT + FADE;

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get() - fadeFrom, [0, FADE], [0, 1], 'clamp'),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOnScroll
      ? interpolate(scrollY.get() - fadeFrom, [FADE, HEADER_HEIGHT], [0, 1], 'clamp')
      : 1,
  }));

  return (
    <View className="absolute inset-x-0 top-0" pointerEvents="box-none" style={{ height }}>
      <Animated.View
        style={[{ position: 'absolute', inset: 0 }, backdropStyle]}
        pointerEvents="none">
        <LinearGradient
          style={{ flex: 1 }}
          colors={[background, background, `${background}00`]}
          locations={[0, 1 - FADE / height, 1]}
        />
      </Animated.View>

      <View
        className="flex-row items-center justify-between px-4"
        pointerEvents="box-none"
        style={{ height: HEADER_HEIGHT, marginTop: top }}>
        {title && (
          <Animated.View
            style={[{ position: 'absolute', left: 72, right: 72 }, titleStyle]}
            pointerEvents="none">
            <Heading className="text-center text-lg font-semibold" numberOfLines={1}>
              {title}
            </Heading>
          </Animated.View>
        )}
        {left ?? <View />}
        {center}
        {right}
      </View>
    </View>
  );
}

export function BackButton() {
  return (
    <IconButton
      icon={Platform.OS === 'ios' ? 'chevron-left' : 'back'}
      size={21}
      strokeWidth={2.6}
      label="Voltar"
      onPress={closeScreen}
    />
  );
}

export function CloseButton() {
  return (
    <IconButton icon="close" size={20} strokeWidth={2.5} label="Fechar" onPress={closeScreen} />
  );
}
