import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { Text } from '@/components/ui/text';
import { mediaUrl } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';

const TEXT_SIZE = {
  36: 'text-sm',
  38: 'text-base',
  40: 'text-base',
  44: 'text-base',
  60: 'text-2xl',
  92: 'text-4xl',
  112: 'text-[40px] leading-[48px]',
};

type AvatarProps = { name: string; url: string | null; size: keyof typeof TEXT_SIZE };

export function Avatar({ name, url, size }: AvatarProps) {
  return (
    <LinearGradient
      colors={['#828996', '#626977']}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text className={cn('font-semibold text-white', TEXT_SIZE[size])}>{getInitials(name)}</Text>
      {url && (
        <Image
          source={mediaUrl(url)}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessible={false}
        />
      )}
    </LinearGradient>
  );
}
