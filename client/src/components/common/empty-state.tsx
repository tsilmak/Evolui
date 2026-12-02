import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Text } from '@/components/ui/text';

type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  text: string;
  children?: ReactNode;
};

export function EmptyState({ icon, text, children }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 rounded-xl border border-dashed border-border px-6 py-10">
      <Ionicons name={icon} size={36} className="text-muted-foreground" />
      <Text className="text-center text-muted-foreground">{text}</Text>
      {children}
    </View>
  );
}
