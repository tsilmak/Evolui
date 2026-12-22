import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const width = 100 / options.length;
  const selected = options.findIndex((option) => option.value === value);

  return (
    <View className="rounded-full bg-track p-[3px]" role="tablist">
      <View className="h-9 flex-row">
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: `${width}%`,
            left: `${width * selected}%`,
            transitionProperty: 'left',
            transitionDuration: 200,
          }}>
          <View
            className="flex-1 rounded-full bg-thumb"
            style={{ boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)' }}
          />
        </Animated.View>

        {options.map((option) => (
          <Pressable
            key={option.value}
            className="flex-1 items-center justify-center"
            role="tab"
            aria-selected={option.value === value}
            onPress={() => onChange(option.value)}>
            <Text
              className={cn('text-base font-medium', option.value === value && 'font-semibold')}
              numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
