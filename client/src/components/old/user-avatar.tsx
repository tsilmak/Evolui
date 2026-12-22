import { Avatar, AvatarFallback, AvatarImage } from '@/components/old/avatar';
import { Text } from '@/components/ui/text';
import { mediaUrl } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';

type UserAvatarProps = {
  name: string;
  url: string | null;
  className?: string;
  textClassName?: string;
};

export function UserAvatar({ name, url, className, textClassName }: UserAvatarProps) {
  return (
    <Avatar alt={name} className={className}>
      {url && <AvatarImage source={{ uri: mediaUrl(url) }} />}
      <AvatarFallback>
        <Text className={cn('font-semibold', textClassName)}>{getInitials(name)}</Text>
      </AvatarFallback>
    </Avatar>
  );
}
