import { View } from 'react-native';

import { deleteAction, DeleteOnHover } from '@/components/common/swipe-to-delete';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type SetNumberProps = {
  number: number;
  className: string;
  removeLabel: string;
  onRemove?: () => void;
};

export function SetNumber({ number, className, removeLabel, onRemove }: SetNumberProps) {
  return (
    <View
      className={cn('items-center justify-center self-stretch', className)}
      accessible
      {...(onRemove && deleteAction(removeLabel, onRemove))}>
      <Text className="font-semibold">{number}</Text>
      {onRemove && <DeleteOnHover className="inset-0" label={removeLabel} onPress={onRemove} />}
    </View>
  );
}
