import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_BUTTON_SPACE, FloatingButton } from '@/components/common/floating-button';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';

type FormScreenProps = {
  maxWidth?: number;
  className?: string;
  button: { label: string; onPress: () => void; disabled?: boolean };
  children: ReactNode;
};

export function FormScreen({
  maxWidth = PAGE_WIDTH.form,
  className,
  button,
  children,
}: FormScreenProps) {
  const headerHeight = useStableHeaderHeight();
  const keyboardPadding = useKeyboardPadding();
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingBottom: keyboardPadding && keyboardPadding + FLOATING_BUTTON_SPACE }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName={className}
        contentContainerStyle={[
          centered(maxWidth),
          { paddingTop: headerHeight + 24, paddingBottom: bottom + FLOATING_BUTTON_SPACE },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        {children}
      </ScrollView>

      <FloatingButton {...button} />
    </View>
  );
}
