import { Image } from 'expo-image';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { cn } from '@/lib/utils';

type ImageCarouselProps = {
  images: { uri: string; alt: string }[];
  trailingSlide?: ReactNode;
  className?: string;
};

export function ImageCarousel({ images, trailingSlide, className }: ImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const { width: windowWidth } = useWindowDimensions();
  const [width, setWidth] = useState(windowWidth);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const slideCount = images.length + (trailingSlide ? 1 : 0);
  if (!slideCount) return null;

  const goTo = (next: number) => scrollRef.current?.scrollTo({ x: next * width, animated: true });
  const showArrows = Platform.OS === 'web' && slideCount > 1;

  return (
    <>
      <View
        className={cn('aspect-[4/5] w-full overflow-hidden', className)}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}>
          {images.map(({ uri, alt }) => (
            <Image
              key={uri}
              source={uri}
              accessibilityLabel={alt}
              style={{ width, height: '100%' }}
              contentFit="cover"
              transition={150}
            />
          ))}
          {trailingSlide && <View style={{ width, height: '100%' }}>{trailingSlide}</View>}
        </ScrollView>

        {showArrows && index > 0 && <Arrow direction="previous" onPress={() => goTo(index - 1)} />}
        {showArrows && index < slideCount - 1 && (
          <Arrow direction="next" onPress={() => goTo(index + 1)} />
        )}
      </View>

      {slideCount > 1 && (
        <View
          accessible
          accessibilityLabel={`Página ${index + 1} de ${slideCount}`}
          className="flex-row justify-center gap-1.5 py-2">
          {Array.from({ length: slideCount }, (_, i) => (
            <View
              key={i}
              className={cn(
                'size-2 rounded-full',
                i === index ? 'bg-primary' : 'bg-muted-foreground/40'
              )}
            />
          ))}
        </View>
      )}
    </>
  );
}

type ArrowProps = {
  direction: 'previous' | 'next';
  onPress: () => void;
};

function Arrow({ direction, onPress }: ArrowProps) {
  const previous = direction === 'previous';

  return (
    <Pressable
      className={cn(
        'absolute top-1/2 -mt-5 size-10 items-center justify-center rounded-full bg-black/45 hover:bg-black/65',
        previous ? 'left-3' : 'right-3'
      )}
      accessibilityRole="button"
      accessibilityLabel={previous ? 'Imagem anterior' : 'Imagem seguinte'}
      onPress={onPress}>
      <Ionicons name={previous ? 'chevron-back' : 'chevron-forward'} size={22} color="#ffffff" />
    </Pressable>
  );
}
