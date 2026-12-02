import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '@/components/ui/text';

export const ITEM_HEIGHT = 44;

type WheelPickerProps = {
  items: string[];
  index: number;
  onChange: (index: number) => void;
};

export function WheelPicker({ items, index, onChange }: WheelPickerProps) {
  const [initial] = useState(index);
  const y = useSharedValue(initial * ITEM_HEIGHT);
  const selected = useSharedValue(initial);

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
    <View className="w-16" style={{ height: ITEM_HEIGHT * 5 }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentOffset={{ x: 0, y: initial * ITEM_HEIGHT }}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}>
        {items.map((label, i) => (
          <WheelItem key={label} label={label} index={i} y={y} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

function WheelItem({ label, index, y }: { label: string; index: number; y: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const distance = y.get() / ITEM_HEIGHT - index;
    return {
      opacity: interpolate(Math.abs(distance), [0, 1, 2], [1, 0.4, 0.12], 'clamp'),
      transform: [
        { perspective: 400 },
        { rotateX: `${interpolate(distance, [-2, 2], [-50, 50], 'clamp')}deg` },
      ],
    };
  });

  return (
    <Animated.View style={[{ height: ITEM_HEIGHT, justifyContent: 'center' }, style]}>
      <Text className="text-center text-2xl font-semibold">{label}</Text>
    </Animated.View>
  );
}
