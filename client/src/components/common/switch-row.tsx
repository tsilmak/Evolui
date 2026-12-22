import type { ComponentProps } from 'react';
import { Pressable, Switch, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Text } from '@/components/ui/text';

type SwitchRowProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

export function SwitchRow({ icon, title, description, value, onChange }: SwitchRowProps) {
  return (
    <Pressable
      className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70"
      role="switch"
      accessibilityLabel={title}
      aria-checked={value}
      onPress={() => onChange(!value)}>
      <Ionicons name={icon} size={22} className="text-foreground" />
      <View className="flex-1">
        <Text className="font-semibold">{title}</Text>
        <Text className="text-sm text-muted-foreground">{description}</Text>
      </View>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Switch value={value} />
      </View>
    </Pressable>
  );
}
