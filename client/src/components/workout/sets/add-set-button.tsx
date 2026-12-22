import Ionicons from '@/components/common/ionicons';
import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';

export function AddSetButton({ disabled, onPress }: { disabled?: boolean; onPress: () => void }) {
  return (
    <Button variant="outline" className="mx-4" disabled={disabled} onPress={onPress}>
      <Ionicons name="add" size={20} className="text-foreground" />
      <Text className="text-base">Adicionar série</Text>
    </Button>
  );
}
