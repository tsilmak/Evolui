import { View } from 'react-native';

import { cn } from '@/lib/utils';

export type SwitchProps = { value: boolean; onChange: (value: boolean) => void };

export function Switch({ value }: SwitchProps) {
  return (
    <View
      className={cn(
        'h-8 w-[52px] justify-center rounded-full border-2 px-1.5',
        value ? 'border-button bg-button' : 'border-muted bg-track'
      )}>
      <View
        className={cn(
          'rounded-full transition-all',
          value ? 'size-6 translate-x-4 bg-white' : 'size-4 bg-muted'
        )}
      />
    </View>
  );
}
