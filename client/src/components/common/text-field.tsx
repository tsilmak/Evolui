import type { ComponentProps } from 'react';
import { TextInput, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type TextFieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string | null;
};

export function TextField({ label, error, className, ...props }: TextFieldProps) {
  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        className={cn(
          'h-11 rounded-xl border border-input bg-background px-3 text-[16px] text-foreground shadow-sm shadow-black/5 placeholder:text-muted-foreground/50 web:outline-none dark:bg-input/30',
          error && 'border-destructive',
          className
        )}
        {...props}
      />
      {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
    </View>
  );
}
