import { useState } from 'react';
import { ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextField } from '@/components/common/text-field';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { deleteAccount } from '@/store/auth';

export default function DeleteAccountScreen() {
  const headerHeight = useStableHeaderHeight();
  const keyboardPadding = useKeyboardPadding();
  const { bottom } = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount(password);
    } catch (e) {
      setError(errorMessage(e));
      setDeleting(false);
    }
  };

  const confirmDelete = () =>
    confirmAction(
      'Apagar conta',
      'A conta e todos os teus dados são apagados para sempre. Queres continuar?',
      'Apagar conta',
      remove
    );

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-5 px-4"
      contentContainerStyle={[
        centered(PAGE_WIDTH.auth),
        { paddingTop: headerHeight + 24, paddingBottom: (keyboardPadding || bottom) + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets>
      <Text className="text-muted-foreground">
        Ao apagar a conta perdes as rotinas, os treinos, as publicações, os comentários e as fotos.
        Não é possível voltar atrás.
      </Text>
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        maxLength={72}
      />
      {error && <Text className="text-sm text-destructive">{error}</Text>}
      <Button
        variant="destructive"
        size="lg"
        disabled={password.length === 0 || deleting}
        onPress={confirmDelete}>
        {deleting ? <ActivityIndicator color="#ffffff" /> : <Text>Apagar conta</Text>}
      </Button>
    </ScrollView>
  );
}
