import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { cssInterop } from 'nativewind';
import { View, type ViewProps, type ViewStyle } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { cn } from '@/lib/utils';

cssInterop(GlassView, { className: 'style' });

export const hasLiquidGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

const SHADOW = {
  light: '0 0 0 0.5px rgba(0, 0, 0, 0.04), 0 3px 12px rgba(0, 0, 0, 0.09)',
  dark: '0 0 0 0.5px rgba(255, 255, 255, 0.06), 0 4px 14px rgba(0, 0, 0, 0.4)',
};

type SurfaceProps = ViewProps & { style?: ViewStyle };

export function Surface({ className, style, ...props }: SurfaceProps) {
  const colorScheme = useColorScheme();

  return hasLiquidGlass ? (
    <GlassView
      isInteractive
      colorScheme={colorScheme}
      className={className}
      style={style}
      {...props}
    />
  ) : (
    <View
      className={cn('bg-surface', className)}
      style={{ boxShadow: SHADOW[colorScheme], ...style }}
      {...props}
    />
  );
}
