import { createContext, useContext, type ComponentProps } from 'react';
import { Platform, Text as RNText, type TextStyle } from 'react-native';

import { cn } from '@/lib/utils';

export const TextClassContext = createContext<string | undefined>(undefined);

type TextProps = ComponentProps<typeof RNText>;

export const tabularNums: TextStyle | undefined =
  Platform.OS === 'web' ? undefined : { fontVariant: ['tabular-nums'] };

export function Text({ className, ...props }: TextProps) {
  const inherited = useContext(TextClassContext);

  return (
    <RNText
      className={cn('text-lg text-foreground web:font-sans', inherited, className)}
      style={tabularNums}
      {...props}
    />
  );
}

export function Heading({ className, ...props }: TextProps) {
  return <Text role="heading" className={cn('text-2xl font-bold', className)} {...props} />;
}
