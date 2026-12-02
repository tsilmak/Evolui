import type { ReactNode } from 'react';
import { View, type TextStyle } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

type StatProps = { label: string; value: ReactNode; className?: string; valueClassName?: string };

export function Stat({ label, value, className, valueClassName }: StatProps) {
  return (
    <View className={cn('gap-0.5', className)}>
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text
        className={cn('text-base font-semibold', valueClassName)}
        style={tabularNums}
        numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
