import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import { Separator } from '@/components/ui/card';
import { Icon, type IconName } from '@/components/ui/icon';
import { Surface } from '@/components/ui/surface';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export type MenuOption = {
  title: string;
  icon?: IconName;
  selected?: boolean;
  destructive?: boolean;
  onPress: () => void;
};

export type OptionsMenuProps = {
  label: string;
  options: MenuOption[];
  align?: 'start' | 'center' | 'end';
  width?: number;
  className?: string;
  children: ReactNode;
};

type Anchor = { x: number; y: number; width: number; height: number };

const ITEM_HEIGHT = 48;
const PADDING = 8;
const SEPARATOR_HEIGHT = 13;
const GAP = 4;
const EDGE = 24;
const MARGIN = 16;

export function OptionsMenu({
  label,
  options,
  align = 'end',
  width = 250,
  className,
  children,
}: OptionsMenuProps) {
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const window = useWindowDimensions();

  const open = () =>
    triggerRef.current?.measure((_x, _y, width, height, x, y) =>
      setAnchor({ x, y, width, height })
    );
  const close = () => setAnchor(null);

  const hasSeparator = options.findIndex((option) => option.destructive) > 0;
  const menuHeight =
    options.length * ITEM_HEIGHT + PADDING * 2 + (hasSeparator ? SEPARATOR_HEIGHT : 0);

  const place = (trigger: Anchor) => {
    const below = trigger.y + trigger.height + GAP;
    const fitsBelow = below + menuHeight + EDGE <= window.height;
    const left = {
      start: Math.min(trigger.x, window.width - MARGIN - width),
      center: Math.min(trigger.x + (trigger.width - width) / 2, window.width - EDGE - width),
      end: Math.min(trigger.x + trigger.width - width, window.width - EDGE - width),
    };

    return {
      width,
      left: left[align],
      top: fitsBelow ? below : Math.max(EDGE, trigger.y - GAP - menuHeight),
    };
  };

  return (
    <>
      <Pressable
        ref={triggerRef}
        className={cn('active:opacity-60', className)}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={open}>
        {children}
      </Pressable>

      <Modal
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        visible={anchor !== null}
        animationType="fade"
        onRequestClose={close}>
        <Pressable
          className="absolute inset-0 bg-black/[0.08]"
          accessibilityLabel="Fechar menu"
          onPress={close}
        />

        {anchor && (
          <Surface
            role="menu"
            aria-label={label}
            className="absolute rounded-[20px]"
            style={{ paddingVertical: PADDING, ...place(anchor) }}>
            {options.map(({ title, icon, selected, destructive, onPress }, index) => (
              <View key={title}>
                {destructive && index > 0 && (
                  <View className="mx-[18px] my-1.5">
                    <Separator />
                  </View>
                )}
                <Pressable
                  role="menuitem"
                  className="flex-row items-center gap-3.5 px-[18px] hover:bg-fill active:bg-fill"
                  style={{ height: ITEM_HEIGHT }}
                  onPress={() => {
                    close();
                    onPress();
                  }}>
                  {icon && <Icon name={icon} color={destructive ? 'destructive' : 'foreground'} />}
                  {selected && <Icon name="check" />}
                  {selected === false && <View className="w-[22px]" />}
                  <Text className={cn(destructive && 'text-destructive')} numberOfLines={1}>
                    {title}
                  </Text>
                </Pressable>
              </View>
            ))}
          </Surface>
        )}
      </Modal>
    </>
  );
}
