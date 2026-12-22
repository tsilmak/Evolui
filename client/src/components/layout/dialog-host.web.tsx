import { Modal, Pressable, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { closeDialog, useDialogStore } from '@/store/dialog';

export function DialogHost() {
  const dialog = useDialogStore((s) => s.dialog);
  const choices = dialog?.choices ?? [];
  const stacked = choices.length > 1;

  const cancel = (
    <Button variant="outline" className={cn(stacked && 'w-full')} onPress={closeDialog}>
      <Text>{choices.length > 0 ? 'Cancelar' : 'OK'}</Text>
    </Button>
  );

  return (
    <Modal transparent visible={dialog !== null} animationType="fade" onRequestClose={closeDialog}>
      <View className="flex-1 items-center justify-center p-4">
        <Pressable
          className="absolute inset-0 bg-black/50"
          accessibilityLabel="Fechar"
          onPress={closeDialog}
        />

        {dialog && (
          <View
            role="alertdialog"
            aria-label={dialog.title}
            className="w-full max-w-sm gap-5 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/20">
            <View className="gap-1.5">
              <Text className="text-lg font-semibold">{dialog.title}</Text>
              <Text className="text-muted-foreground">{dialog.message}</Text>
            </View>

            <View className={stacked ? 'gap-2' : 'flex-row justify-end gap-2'}>
              {!stacked && cancel}
              {choices.map(({ text, onPress, destructive }) => (
                <Button
                  key={text}
                  variant={destructive ? 'destructive' : 'default'}
                  className={cn(stacked && 'w-full')}
                  onPress={() => {
                    closeDialog();
                    onPress();
                  }}>
                  <Text>{text}</Text>
                </Button>
              ))}
              {stacked && cancel}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}
