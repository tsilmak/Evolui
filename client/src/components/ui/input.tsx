import type { ComponentProps } from 'react';
import { TextInput } from 'react-native';

import { tabularNums } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      className={cn(
        'p-0 text-[17px] text-foreground placeholder:text-muted web:font-sans',
        className
      )}
      style={tabularNums}
      {...props}
    />
  );
}
