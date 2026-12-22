import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';

type AuthScreenProps = {
  title: string;
  subtitle: string;
  submitLabel: string;
  submitting: boolean;
  error: string | null;
  onSubmit: () => void;
  footer: { text: string; linkLabel: string; href: Href };
  children: ReactNode;
};

export function AuthScreen({
  title,
  subtitle,
  submitLabel,
  submitting,
  error,
  onSubmit,
  footer,
  children,
}: AuthScreenProps) {
  const keyboardPadding = useKeyboardPadding();
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: keyboardPadding }}>
      <ScrollView
        contentContainerStyle={[
          centered(PAGE_WIDTH.auth),
          {
            flexGrow: 1,
            justifyContent: 'center',
            paddingTop: top + 24,
            paddingBottom: bottom + 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View className="gap-6 px-6">
          <View className="gap-2">
            <Text className="text-3xl font-bold">{title}</Text>
            <Text className="text-muted-foreground">{subtitle}</Text>
          </View>

          <View className="gap-4">{children}</View>

          {error ? (
            <Text accessibilityRole="alert" className="text-center text-destructive">
              {error}
            </Text>
          ) : null}

          <Button size="lg" disabled={submitting} onPress={onSubmit}>
            <Text>{submitting ? 'Aguarda…' : submitLabel}</Text>
          </Button>

          <View className="flex-row flex-wrap items-center justify-center gap-1">
            <Text className="text-muted-foreground">{footer.text}</Text>
            <Link href={footer.href} replace asChild>
              <Button variant="link" size="sm" className="px-1">
                <Text>{footer.linkLabel}</Text>
              </Button>
            </Link>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
