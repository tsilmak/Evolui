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
      className="border-border flex-row items-center gap-3 rounded-xl border bg-card p-4 active:opacity-70"
      accessible={false}
      tabIndex={-1}
      onPress={() => onChange(!value)}>
      <Ionicons name={icon} size={22} className="text-foreground" />
      <View className="flex-1">
        <Text className="font-semibold">{title}</Text>
        <Text className="text-muted-foreground text-sm">{description}</Text>
      </View>
      <Switch value={value} accessibilityLabel={title} onValueChange={onChange} />
    </Pressable>
  );
}
