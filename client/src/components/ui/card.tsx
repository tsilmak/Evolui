import { StyleSheet, View, type ViewProps } from 'react-native';

import { cn } from '@/lib/utils';

export function Card({ className, ...props }: ViewProps) {
  return <View className={cn('overflow-hidden rounded-card bg-card', className)} {...props} />;
}

export function Separator({ inset = 0 }: { inset?: number }) {
  return (
    <View
      className="bg-separator"
      style={{ height: StyleSheet.hairlineWidth, marginLeft: inset }}
    />
  );
}

export function Skeleton({ className }: { className: string }) {
  return <View className={cn('h-3.5 rounded-[7px] bg-track', className)} />;
}
