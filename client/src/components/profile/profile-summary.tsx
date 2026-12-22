import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/card';
import { Heading, Text } from '@/components/ui/text';
import type { PostAuthor } from '@/store/posts';

type ProfileStat = {
  label: string;
  value: number | string | undefined;
  onPress?: () => void;
};

type ProfileSummaryProps = { person: PostAuthor; stats: ProfileStat[]; children?: ReactNode };

export function ProfileSummary({ person, stats, children }: ProfileSummaryProps) {
  return (
    <View className="-mt-[22px] items-center">
      <Avatar name={person.displayName} url={person.avatarUrl} size={92} />
      <Heading className="mt-3 text-center text-3xl" aria-level={1}>
        {person.displayName}
      </Heading>
      <Text className="text-md text-muted">@{person.username}</Text>
      {children && <View className="mt-3.5">{children}</View>}

      <View className="mt-3 w-full flex-row px-3">
        {stats.map(({ label, value, onPress }) => (
          <Pressable
            key={label}
            className="h-12 flex-1 items-center justify-center active:opacity-60"
            disabled={!onPress}
            accessibilityRole={onPress ? 'link' : undefined}
            accessibilityLabel={`${value ?? '–'} ${label}`}
            onPress={onPress}>
            {value === undefined ? (
              <Skeleton className="mb-1 mt-[3px] h-[19px] w-[30px] rounded-md" />
            ) : (
              <Text className="text-xl font-bold">{value}</Text>
            )}
            <Text className="text-sm text-muted">{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
