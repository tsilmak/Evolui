import { Platform, Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { cn } from '@/lib/utils';

type WebDeleteButtonProps = {
  label: string;
  disabled?: boolean;
  onPress: () => void;
};

export function WebDeleteButton({ label, disabled = false, onPress }: WebDeleteButtonProps) {
  if (Platform.OS !== 'web') return null;

  return (
    <Pressable
      className={cn(
        'size-8 items-center justify-center rounded-full hover:bg-accent',
        disabled && 'opacity-30'
      )}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}>
      <Ionicons name="trash-outline" size={17} className="text-muted-foreground" />
    </Pressable>
  );
}

export function WebDeleteSpacer() {
  return Platform.OS === 'web' ? <View className="size-8" /> : null;
}
