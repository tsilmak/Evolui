import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { Heading, Text } from '@/components/ui/text';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useScreenInsets } from '@/hooks/use-screen-insets';

type AuthScreenProps = {
  title: string;
  subtitle?: string;
  submitting: boolean;
  error: string | null;
  onSubmit: () => void;
  footer: { text: string; linkLabel: string; href: Href };
  children: ReactNode;
};

export function AuthScreen({
  title,
  subtitle,
  submitting,
  error,
  onSubmit,
  footer,
  children,
}: AuthScreenProps) {
  const insets = useScreenInsets();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingBottom: Platform.OS === 'android' ? keyboardHeight : 0 }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <View
          className="grow justify-between px-5"
          style={{
            paddingTop: insets.top + 64,
            paddingBottom: keyboardHeight ? 0 : insets.bottom,
          }}>
          <View>
            <View className="-ml-0.5">
              <Logo size={64} />
            </View>
            <Heading className="mt-[22px] text-4xl" aria-level={1}>
              {title}
            </Heading>
            {subtitle && <Text className="mt-1 text-muted">{subtitle}</Text>}
            <Card className="mt-[26px]">{children}</Card>
            {error && (
              <Text
                className="px-[18px] pt-2.5 text-base font-medium text-destructive"
                accessibilityRole="alert">
                {error}
              </Text>
            )}
            <Button className="mt-[18px]" label={title} loading={submitting} onPress={onSubmit} />
          </View>

          <View className="flex-row items-center justify-center gap-0.5 pt-6">
            <Text className="text-base text-muted">{footer.text}</Text>
            <Link href={footer.href} dismissTo={footer.href === '/login'} asChild>
              <Pressable className="h-11 justify-center px-1.5 active:opacity-60">
                <Text className="text-base font-semibold text-primary">{footer.linkLabel}</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
