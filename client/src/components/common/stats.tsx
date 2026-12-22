import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type StatsProps = {
  items: { label: string; value: ReactNode }[];
  className?: string;
};

export function Stats({ items, className }: StatsProps) {
  return (
    <View className={cn('flex-row', className)}>
      {items.map(({ label, value }) => (
        <View key={label} className="flex-1 items-center">
          <Text className="text-sm text-muted">{label}</Text>
          <Text className="text-xl font-bold tabular-nums" numberOfLines={1}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}
