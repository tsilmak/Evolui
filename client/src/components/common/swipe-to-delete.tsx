import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Icon } from '@/components/ui/icon';

type SwipeToDeleteProps = {
  enabled?: boolean;
  onDelete: () => void;
  children: ReactNode;
};

export function SwipeToDelete({ enabled, onDelete, children }: SwipeToDeleteProps) {
  return (
    <ReanimatedSwipeable
      enabled={enabled}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          className="w-[76px] items-center justify-center active:opacity-60"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onPress={onDelete}>
          <View className="size-11 items-center justify-center rounded-full bg-destructive">
            <Icon name="trash" strokeWidth={2} color="white" />
          </View>
        </Pressable>
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}
