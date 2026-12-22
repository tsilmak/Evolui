import type { ReactNode } from 'react';
import { Platform, Pressable } from 'react-native';

import { OptionsMenu, type OptionsMenuProps } from '@/components/common/options-menu';
import { cn } from '@/lib/utils';

type PhotoMenuProps = Pick<OptionsMenuProps, 'label' | 'align' | 'className'> & {
  onTakePhoto: () => void;
  onPickPhoto: () => void;
  onRemovePhoto?: () => void;
  children: ReactNode;
};

const isWeb = Platform.OS === 'web';

export function PhotoMenu({
  label,
  align,
  className,
  onTakePhoto,
  onPickPhoto,
  onRemovePhoto,
  children,
}: PhotoMenuProps) {
  if (isWeb && !onRemovePhoto) {
    return (
      <Pressable
        className={cn('active:opacity-60', className)}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPickPhoto}>
        {children}
      </Pressable>
    );
  }

  return (
    <OptionsMenu
      label={label}
      align={align}
      width={256}
      className={className}
      options={[
        ...(isWeb ? [] : [{ title: 'Tirar foto', icon: 'camera' as const, onPress: onTakePhoto }]),
        { title: 'Escolher da galeria', icon: 'image', onPress: onPickPhoto },
        ...(onRemovePhoto
          ? [
              {
                title: 'Remover foto',
                icon: 'trash' as const,
                destructive: true,
                onPress: onRemovePhoto,
              },
            ]
          : []),
      ]}>
      {children}
    </OptionsMenu>
  );
}
