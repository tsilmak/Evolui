import type { MenuAction } from '@expo/ui/community/menu';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type Anchor = { x: number; y: number; width: number; height: number };

type OptionsMenuProps = {
  label: string;
  title?: string;
  align?: 'start' | 'end';
  size?: 'icon' | 'sm';
  actions: (MenuAction & { id: string; onPress: () => void })[];
  children: ReactNode;
};

const MENU_WIDTH = 224;
const ITEM_HEIGHT = 44;
const GAP = 6;
const MARGIN = 8;

export function OptionsMenu({
  label,
  align = 'end',
  size = 'icon',
  actions,
  children,
}: OptionsMenuProps) {
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const items = actions.filter((action) => !action.attributes?.hidden);
  const menuHeight = items.length * ITEM_HEIGHT + 8;

  const open = () =>
    triggerRef.current?.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y, width, height })
    );
  const close = () => setAnchor(null);

  const position = (target: Anchor) => {
    const left = align === 'end' ? target.x + target.width - MENU_WIDTH : target.x;
    const below = target.y + target.height + GAP;
    const fitsBelow = below + menuHeight <= windowHeight - MARGIN;

    return {
      left: Math.min(Math.max(left, MARGIN), windowWidth - MENU_WIDTH - MARGIN),
      top: fitsBelow ? below : Math.max(MARGIN, target.y - menuHeight - GAP),
    };
  };

  return (
    <>
      <View ref={triggerRef}>
        <Button
          variant="ghost"
          size={size}
          className={size === 'icon' ? 'rounded-full' : undefined}
          accessibilityLabel={label}
          onPress={open}>
          {children}
        </Button>
      </View>

      <Modal transparent visible={anchor !== null} animationType="fade" onRequestClose={close}>
        <Pressable className="absolute inset-0" accessibilityLabel="Fechar menu" onPress={close} />

        {anchor && (
          <View
            role="menu"
            className="border-border bg-popover absolute gap-0.5 rounded-xl border p-1 shadow-lg shadow-black/15"
            style={{ width: MENU_WIDTH, ...position(anchor) }}>
            {items.map((action) => {
              const destructive = action.attributes?.destructive;

              return (
                <Pressable
                  key={action.id}
                  role="menuitem"
                  className="hover:bg-accent active:bg-accent flex-row items-center gap-3 rounded-lg px-3"
                  style={{ height: ITEM_HEIGHT }}
                  onPress={() => {
                    close();
                    action.onPress();
                  }}>
                  <Text
                    className={cn('flex-1 text-base', destructive && 'text-destructive')}
                    numberOfLines={1}>
                    {action.title}
                  </Text>
                  {action.state === 'on' && (
                    <Ionicons name="checkmark" size={18} className="text-foreground" />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </Modal>
    </>
  );
}
