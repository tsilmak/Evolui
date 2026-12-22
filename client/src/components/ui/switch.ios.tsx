import { Host, Switch as NativeSwitch } from '@expo/ui';
import { View } from 'react-native';

import type { SwitchProps } from '@/components/ui/switch';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useColors } from '@/hooks/use-colors';

export function Switch({ value, onChange }: SwitchProps) {
  const colorScheme = useColorScheme();
  const { button } = useColors();

  return (
    <View onStartShouldSetResponder={() => true}>
      <Host matchContents colorScheme={colorScheme} seedColor={button}>
        <NativeSwitch value={value} onValueChange={onChange} />
      </Host>
    </View>
  );
}
