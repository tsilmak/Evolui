import { MenuView } from '@expo/ui/community/menu';
import { View } from 'react-native';

import type { MenuOption, OptionsMenuProps } from '@/components/common/options-menu';

const SF_SYMBOLS = {
  camera: 'camera',
  duplicate: 'plus.square.on.square',
  edit: 'pencil',
  image: 'photo.on.rectangle',
  reorder: 'arrow.up.arrow.down',
  timer: 'timer',
  trash: 'trash',
  unfollow: 'person.badge.minus',
} as const;

const toAction = ({ title, icon, selected, destructive }: MenuOption) => ({
  title,
  image: SF_SYMBOLS[icon as keyof typeof SF_SYMBOLS],
  state: selected === undefined ? undefined : selected ? ('on' as const) : ('off' as const),
  attributes: { destructive },
});

export function OptionsMenu({ label, options, className, children }: OptionsMenuProps) {
  const destructive = options.filter((option) => option.destructive).map(toAction);

  return (
    <MenuView
      actions={[
        ...options.filter((option) => !option.destructive).map(toAction),
        ...(destructive.length > 0
          ? [{ title: '', displayInline: true, subactions: destructive }]
          : []),
      ]}
      onPressAction={({ nativeEvent }) =>
        options.find((option) => option.title === nativeEvent.event)?.onPress()
      }>
      <View accessible className={className} accessibilityRole="button" accessibilityLabel={label}>
        {children}
      </View>
    </MenuView>
  );
}
