import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import Ionicons from '@/components/common/ionicons';

type SwipeToDeleteProps = {
  onDelete: () => void;
  enabled?: boolean;
  children: ReactNode;
};

export function SwipeToDelete({ onDelete, enabled, children }: SwipeToDeleteProps) {
  return (
    <ReanimatedSwipeable
      enabled={enabled}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          className="w-20 items-center justify-center bg-destructive active:opacity-80"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onPress={onDelete}>
          <Ionicons name="trash-outline" size={22} className="text-destructive-foreground" />
        </Pressable>
      )}>
      {children}
    </ReanimatedSwipeable>
  );
}
