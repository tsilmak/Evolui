import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';

type FormFieldProps = ComponentProps<typeof Input> & { label: string; error?: string | null };

export function FormField({ label, error, ...props }: FormFieldProps) {
  return (
    <View>
      <Input
        placeholder={label}
        accessibilityLabel={label}
        className="h-14 rounded-card px-[18px] web:-outline-offset-2"
        {...props}
      />
      {error && (
        <Text className="-mt-1.5 px-[18px] pb-3 text-sm text-destructive" accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}
