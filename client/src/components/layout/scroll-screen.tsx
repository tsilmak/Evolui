import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header, HEADER_HEIGHT } from '@/components/layout/header';
import { Heading } from '@/components/ui/text';
import { useColors } from '@/hooks/use-colors';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { cn } from '@/lib/utils';

const FOOTER_SPACE = 70;

type ScrollScreenProps = Pick<
  ComponentProps<typeof Animated.ScrollView>,
  'ref' | 'refreshControl' | 'onContentSizeChange'
> & {
  title: string;
  largeTitle?: 'beside' | 'below';
  titleOnScroll?: boolean;
  left?: ReactNode;
  right?: ReactNode;
  cover?: ReactNode;
  footer?: ReactNode;
  className?: string;
  bottomSpace?: number;
  children: ReactNode;
};

export function ScrollScreen({
  title,
  largeTitle,
  titleOnScroll = largeTitle !== undefined,
  left,
  right,
  cover,
  footer,
  className,
  bottomSpace = 0,
  children,
  ...scrollViewProps
}: ScrollScreenProps) {
  const insets = useScreenInsets();
  const statusBarHeight = useSafeAreaInsets().top;
  const keyboardHeight = useKeyboardHeight();
  const { background } = useColors();
  const [coverHeight, setCoverHeight] = useState(0);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  const headerHeight = insets.top + HEADER_HEIGHT;
  const top = largeTitle === 'beside' ? insets.top : headerHeight;
  const bottom = keyboardHeight ? 16 : insets.bottom;

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingBottom: Platform.OS === 'android' ? keyboardHeight : 0 }}>
      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: cover ? 0 : top,
          paddingBottom: bottom + bottomSpace + (footer ? FOOTER_SPACE : 0),
        }}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScroll={onScroll}
        scrollEventThrottle={16}
        {...scrollViewProps}>
        {cover && (
          <View onLayout={(event) => setCoverHeight(event.nativeEvent.layout.height)}>{cover}</View>
        )}
        {largeTitle && (
          <LargeTitle className={cn(largeTitle === 'below' && 'mt-2.5')}>{title}</LargeTitle>
        )}
        <View className={cn('grow gap-6 px-4 pt-4', className)}>{children}</View>
      </Animated.ScrollView>

      {cover && (
        <LinearGradient
          style={{ position: 'absolute', left: 0, right: 0, height: statusBarHeight * 1.5 }}
          colors={[`${background}cc`, `${background}00`]}
          pointerEvents="none"
        />
      )}

      <Header
        title={title}
        left={left}
        right={right}
        scrollY={scrollY}
        titleOnScroll={titleOnScroll}
        fadeFrom={cover ? coverHeight - headerHeight : 0}
      />

      {footer && (
        <View
          className="absolute inset-x-0 px-4 pt-10"
          pointerEvents="box-none"
          style={{ bottom: keyboardHeight, paddingBottom: bottom }}>
          <LinearGradient
            style={StyleSheet.absoluteFill}
            colors={[`${background}00`, background]}
            locations={[0, 0.5]}
            pointerEvents="none"
          />
          {footer}
        </View>
      )}
    </View>
  );
}

function LargeTitle({ className, children }: { className?: string; children: string }) {
  return (
    <Heading className={cn('px-4 text-4xl leading-[44px]', className)} aria-level={1}>
      {children}
    </Heading>
  );
}
