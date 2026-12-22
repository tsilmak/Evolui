import { Fragment, type ReactNode } from 'react';
import { View } from 'react-native';

import { Card, Separator, Skeleton } from '@/components/ui/card';

const NAME_WIDTHS = ['w-32', 'w-36', 'w-[84px]'];

type SkeletonRowsProps = {
  label: string;
  count?: number;
  round?: boolean;
  end?: ReactNode;
};

export function SkeletonRows({ label, count = 3, round, end }: SkeletonRowsProps) {
  return (
    <Card aria-label={label} aria-busy>
      {Array.from({ length: count }, (_, index) => (
        <Fragment key={index}>
          {index > 0 && <Separator inset={76} />}
          <View className="h-[76px] flex-row items-center gap-3 pl-4 pr-3.5">
            <Skeleton className={round ? 'size-12 rounded-full' : 'size-12 rounded-xl'} />
            <View className="flex-1 gap-2">
              <Skeleton className={NAME_WIDTHS[index % NAME_WIDTHS.length]} />
              <Skeleton className="h-3 w-[76px]" />
            </View>
            {end}
          </View>
        </Fragment>
      ))}
    </Card>
  );
}
