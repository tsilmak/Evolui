import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const hasLiquidGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type GlassSurfaceProps = Omit<ComponentProps<typeof GlassView>, 'colorScheme' | 'tintColor'> & {
  tint?: { light: string; dark: string };
  fallbackClassName?: string;
};

export function GlassSurface({ tint, fallbackClassName, ...props }: GlassSurfaceProps) {
  const colorScheme = useColorScheme();

  if (!hasLiquidGlass) {
    return (
      <View className={fallbackClassName} style={props.style}>
        {props.children}
      </View>
    );
  }

  return (
    <GlassView isInteractive colorScheme={colorScheme} tintColor={tint?.[colorScheme]} {...props} />
  );
}
