import { Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { saveColorScheme, useThemeStore } from '@/store/theme';

const THEME_OPTIONS = [
  { value: 'system', label: 'Sistema', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Claro', icon: 'sunny-outline' },
  { value: 'dark', label: 'Escuro', icon: 'moon-outline' },
] as const;

export function ThemePicker() {
  const preference = useThemeStore((s) => s.preference);

  return (
    <View className="gap-3 rounded-xl border border-border bg-card p-5">
      <Text className="font-medium text-muted-foreground">Tema</Text>

      <View accessibilityRole="radiogroup" className="flex-row rounded-xl bg-muted p-1">
        {THEME_OPTIONS.map(({ value, label, icon }) => {
          const selected = preference === value;
          const color = selected ? 'text-foreground' : 'text-muted-foreground';

          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              className={cn(
                'flex-1 flex-row items-center justify-center gap-1.5 rounded-lg py-2',
                selected ? 'bg-background shadow-sm shadow-black/10' : 'shadow-none'
              )}
              onPress={() => saveColorScheme(value)}>
              <Ionicons name={icon} size={16} className={color} />
              <Text className={cn('text-sm font-medium', color)}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
