import { Image } from 'expo-image';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/utils';
import type { Post } from '@/store/posts';

type PhotoCarouselProps = { photos: Post['images']; className: string };

export function PhotoCarousel({ photos, className }: PhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const hasMany = photos.length > 1;

  const goTo = (next: number) => scrollRef.current?.scrollTo({ x: next * width, animated: true });

  return (
    <>
      <View
        className={cn('w-full justify-center bg-track', className)}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <ScrollView
          ref={scrollRef}
          className="absolute inset-0"
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}>
          {photos.map(({ uri, alt }) => (
            <Image
              key={uri}
              source={uri}
              style={{ width, height: '100%' }}
              contentFit="cover"
              transition={150}
              accessibilityLabel={alt}
            />
          ))}
        </ScrollView>

        {Platform.OS === 'web' && hasMany && (
          <View className="flex-row justify-between px-3" pointerEvents="box-none">
            <Arrow
              icon="chevron-left"
              label="Foto anterior"
              hidden={index === 0}
              onPress={() => goTo(index - 1)}
            />
            <Arrow
              icon="chevron-right"
              label="Foto seguinte"
              hidden={index === photos.length - 1}
              onPress={() => goTo(index + 1)}
            />
          </View>
        )}
      </View>

      {hasMany && (
        <View
          accessible
          accessibilityLabel={`Foto ${index + 1} de ${photos.length}`}
          className="flex-row justify-center gap-1.5 pt-3">
          {photos.map(({ uri }, i) => (
            <View
              key={uri}
              className={cn(
                'size-[7px] rounded-full',
                i === index ? 'bg-foreground' : 'bg-separator'
              )}
            />
          ))}
        </View>
      )}
    </>
  );
}

type ArrowProps = {
  icon: 'chevron-left' | 'chevron-right';
  label: string;
  hidden: boolean;
  onPress: () => void;
};

function Arrow({ icon, label, hidden, onPress }: ArrowProps) {
  if (hidden) return <View />;

  return <IconButton icon={icon} size={20} strokeWidth={2.6} label={label} onPress={onPress} />;
}
