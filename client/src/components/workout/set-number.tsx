import { Platform, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type SetNumberProps = {
  number: number;
  className: string;
  removeLabel: string;
  onRemove?: () => void;
};

export function SetNumber({ number, className, removeLabel, onRemove }: SetNumberProps) {
  return (
    <View className={cn('items-center justify-center self-stretch', className)}>
      <Text className="font-semibold">{number}</Text>
      {Platform.OS === 'web' && onRemove && (
        <Pressable
          className="absolute inset-0 hidden items-center justify-center bg-card group-focus-within:flex group-hover:flex"
          accessibilityRole="button"
          accessibilityLabel={removeLabel}
          onPress={onRemove}>
          <Icon name="trash" size={20} color="muted" />
        </Pressable>
      )}
    </View>
  );
}
