import { Pressable } from 'react-native';

import { Icon, type IconProps } from '@/components/ui/icon';
import { Surface } from '@/components/ui/surface';
import { cn } from '@/lib/utils';

type IconButtonProps = Omit<IconProps, 'name'> & {
  icon: IconProps['name'];
  label: string;
  variant?: 'surface' | 'fill' | 'plain';
  disabled?: boolean;
  className?: string;
  onPress: () => void;
};

export function IconButton({
  icon,
  label,
  variant = 'surface',
  disabled,
  className,
  onPress,
  ...iconProps
}: IconButtonProps) {
  const button = (
    <Pressable
      className={cn(
        'size-11 items-center justify-center rounded-full active:opacity-60',
        variant === 'fill' && 'bg-fill',
        className
      )}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}>
      <Icon name={icon} {...iconProps} />
    </Pressable>
  );

  return variant === 'surface' ? <Surface className="rounded-full">{button}</Surface> : button;
}
