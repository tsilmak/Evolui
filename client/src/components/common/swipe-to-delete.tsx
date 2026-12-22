import type { ReactNode } from 'react';
import { Platform, Pressable, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

const hasMouse = Platform.OS === 'web' && window.matchMedia('(hover: hover)').matches;

type SwipeToDeleteProps = {
  enabled?: boolean;
  onDelete: () => void;
  children: ReactNode;
};

export function SwipeToDelete({ enabled = true, onDelete, children }: SwipeToDeleteProps) {
  return (
    <ReanimatedSwipeable
      enabled={enabled && !hasMouse}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          className="w-[76px] items-end justify-center pr-3 active:opacity-60"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          tabIndex={-1}
          onPress={onDelete}>
          <View className="size-12 items-center justify-center rounded-full bg-destructive">
            <Icon name="trash" strokeWidth={2} color="white" />
          </View>
        </Pressable>
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}

export const deleteAction = (label: string, onDelete: () => void) => ({
  accessibilityActions: [{ name: 'delete', label }],
  onAccessibilityAction: onDelete,
});

type DeleteOnHoverProps = { label: string; className: string; onPress: () => void };

export function DeleteOnHover({ label, className, onPress }: DeleteOnHoverProps) {
  if (Platform.OS !== 'web') return null;

  return (
    <Pressable
      className={cn(
        'absolute hidden items-center justify-center bg-card group-focus-within:flex group-hover:flex',
        className
      )}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}>
      <Icon name="trash" size={20} color="muted" />
    </Pressable>
  );
}
