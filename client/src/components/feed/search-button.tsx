import { router } from 'expo-router';

import Ionicons from '@/components/common/ionicons';
import { Button } from '@/components/old/button';

export function SearchButton() {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      accessibilityLabel="Procurar pessoas"
      onPress={() => router.push('/procurar')}>
      <Ionicons name="search" size={22} className="text-foreground" />
    </Button>
  );
}
