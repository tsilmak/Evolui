import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export const ITEM_HEIGHT = 40;

const WEB_SNAP = Platform.select({ web: { scrollSnapType: 'y mandatory' } }) as ViewStyle;

type WheelPickerProps = {
  label: string;
  items: string[];
  index: number;
  onChange: (index: number) => void;
};

export function WheelPicker({ label, items, index, onChange }: WheelPickerProps) {
  const [initial] = useState(index);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(initial * ITEM_HEIGHT);
  const selected = useSharedValue(initial);

  const scrollToInitial = () =>
    scrollRef.current?.scrollTo({ y: initial * ITEM_HEIGHT, animated: false });

  const select = (i: number) => {
    Haptics.selectionAsync();
    onChange(i);
  };

  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
    const i = Math.min(items.length - 1, Math.max(0, Math.round(y.get() / ITEM_HEIGHT)));
    if (i === selected.get()) return;
    selected.set(i);
    scheduleOnRN(select, i);
  });

  return (
    <View className="w-16" style={{ height: ITEM_HEIGHT * 5 }} aria-label={label}>
      <Animated.ScrollView
        ref={scrollRef}
        style={WEB_SNAP}
        onContentSizeChange={scrollToInitial}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}>
        {items.map((item, i) => (
          <View key={item} className="web:snap-center">
            <WheelItem label={item} index={i} selected={i === index} y={y} />
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

type WheelItemProps = {
  label: string;
  index: number;
  selected: boolean;
  y: SharedValue<number>;
};

function WheelItem({ label, index, selected, y }: WheelItemProps) {
  const style = useAnimatedStyle(() => {
    const distance = Math.abs(y.get() / ITEM_HEIGHT - index);
    return {
      opacity: interpolate(distance, [0, 1, 2], [1, 0.42, 0.21], 'clamp'),
      transform: [{ scale: interpolate(distance, [0, 1, 2], [1, 0.91, 0.77], 'clamp') }],
    };
  });

  return (
    <Animated.View style={[{ height: ITEM_HEIGHT, justifyContent: 'center' }, style]}>
      <Text className={cn('text-center text-2xl', selected && 'font-semibold')}>{label}</Text>
    </Animated.View>
  );
}
