import { MenuView, type MenuAction } from '@expo/ui/community/menu';
import type { ReactNode } from 'react';
import { Platform } from 'react-native';

import { Button } from '@/components/old/button';

type OptionsMenuProps = {
  label: string;
  title?: string;
  align?: 'start' | 'end';
  size?: 'icon' | 'sm';
  actions: (MenuAction & { id: string; onPress: () => void })[];
  children: ReactNode;
};

export function OptionsMenu({ label, title, size = 'icon', actions, children }: OptionsMenuProps) {
  return (
    <MenuView
      title={title}
      actions={actions.map(({ onPress, ...action }) => action)}
      onPressAction={({ nativeEvent }) =>
        actions.find((action) => action.id === nativeEvent.event)?.onPress()
      }>
      <Button
        variant="ghost"
        size={size}
        className={size === 'icon' ? 'rounded-full' : undefined}
        accessibilityLabel={label}
        pointerEvents={Platform.OS === 'android' ? 'none' : undefined}>
        {children}
      </Button>
    </MenuView>
  );
}
