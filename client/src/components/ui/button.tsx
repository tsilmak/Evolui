import { cva, type VariantProps } from 'class-variance-authority';
import { ActivityIndicator, Pressable } from 'react-native';

import { Text } from '@/components/ui/text';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

const HEADER_SHADOW =
  'inset 0 1px 1px rgba(255, 255, 255, 0.35), 0 6px 18px rgba(37, 99, 235, 0.22)';

const boxVariants = cva(
  'flex-row items-center justify-center gap-2.5 rounded-full active:opacity-70',
  {
    variants: {
      variant: { primary: 'bg-button', fill: 'bg-fill', tinted: 'bg-fill', card: 'bg-card' },
      size: {
        lg: 'h-[54px] px-4',
        md: 'h-[50px] px-[26px]',
        header: 'h-11 px-[18px]',
        sm: 'h-9 px-4',
      },
    },
  }
);

const textVariants = cva('', {
  variants: {
    variant: {
      primary: 'font-semibold text-white',
      fill: 'font-semibold',
      tinted: 'font-bold text-primary',
      card: 'text-primary',
    },
    size: { lg: '', md: '', header: '', sm: 'text-base' },
  },
});

type ButtonProps = VariantProps<typeof boxVariants> & {
  label: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  textClassName?: string;
  onPress: () => void;
};

export function Button({
  label,
  accessibilityLabel = label,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  loading = false,
  className,
  textClassName,
  onPress,
}: ButtonProps) {
  const colors = useColors();
  const inactive = disabled || loading;

  return (
    <Pressable
      className={cn(boxVariants({ variant, size }), inactive && 'bg-fill', className)}
      style={size === 'header' && !inactive && { boxShadow: HEADER_SHADOW }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}>
      {loading && <ActivityIndicator color={colors.muted} />}
      <Text
        className={cn(textVariants({ variant, size }), textClassName, inactive && 'text-muted')}
        numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
