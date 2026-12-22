import { Pressable, View } from 'react-native';
import { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSurface, hasLiquidGlass } from '@/components/common/glass-surface';
import { TransitionView } from '@/components/common/transition-view';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { cn } from '@/lib/utils';

const BUTTON_HEIGHT = 52;
const BOTTOM_GAP = 12;

export const FLOATING_BUTTON_SPACE = BUTTON_HEIGHT + BOTTOM_GAP + 24;

type FloatingButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function FloatingButton({ label, onPress, disabled = false }: FloatingButtonProps) {
  const { bottom } = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();

  return (
    <TransitionView
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(150)}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: (keyboardHeight || bottom) + BOTTOM_GAP,
        alignItems: 'center',
      }}>
      <View style={centered(PAGE_WIDTH.form)}>
        {hasLiquidGlass ? (
          <GlassSurface
            tint={{ light: '#171717', dark: '#e5e5e5' }}
            style={{ height: BUTTON_HEIGHT, borderRadius: BUTTON_HEIGHT / 2 }}>
            <Pressable
              className={cn('flex-1 items-center justify-center', disabled && 'opacity-50')}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={onPress}>
              <Text className="text-lg font-semibold text-primary-foreground">{label}</Text>
            </Pressable>
          </GlassSurface>
        ) : (
          <Button
            size="lg"
            className="rounded-full shadow-lg shadow-black/20"
            disabled={disabled}
            onPress={onPress}>
            <Text className="text-lg">{label}</Text>
          </Button>
        )}
      </View>
    </TransitionView>
  );
}
