import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { Header, HEADER_HEIGHT } from '@/components/layout/header';
import { Heading } from '@/components/ui/text';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { cn } from '@/lib/utils';

type ScrollScreenProps = {
  title: string;
  largeTitle?: 'beside' | 'below';
  left?: ReactNode;
  right?: ReactNode;
  className?: string;
  bottomSpace?: number;
  refreshControl?: ComponentProps<typeof Animated.ScrollView>['refreshControl'];
  children: ReactNode;
};

export function ScrollScreen({
  title,
  largeTitle,
  left,
  right,
  className,
  bottomSpace = 0,
  refreshControl,
  children,
}: ScrollScreenProps) {
  const { top, bottom } = useScreenInsets();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  return (
    <View className="flex-1 bg-background">
      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: largeTitle === 'beside' ? top : top + HEADER_HEIGHT,
          paddingBottom: bottom + bottomSpace,
        }}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={refreshControl}>
        {largeTitle && (
          <LargeTitle className={cn(largeTitle === 'below' && 'mt-2.5')}>{title}</LargeTitle>
        )}
        <View className={cn('grow gap-6 px-4 pt-4', className)}>{children}</View>
      </Animated.ScrollView>

      <Header
        title={title}
        left={left}
        right={right}
        scrollY={scrollY}
        titleOnScroll={largeTitle !== undefined}
      />
    </View>
  );
}

export function LargeTitle({ className, children }: { className?: string; children: string }) {
  return (
    <Heading className={cn('px-4 text-4xl leading-[44px]', className)} aria-level={1}>
      {children}
    </Heading>
  );
}
