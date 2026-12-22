import { Modal, Pressable, View } from 'react-native';

import { Surface } from '@/components/ui/surface';
import { Heading, Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { closeDialog, useDialogStore, type DialogChoice } from '@/store/dialog';

export function DialogHost() {
  const dialog = useDialogStore((s) => s.dialog);
  const choices = dialog?.choices ?? [];
  const cancel: DialogChoice = { text: choices.length > 0 ? 'Cancelar' : 'OK', onPress: () => {} };
  const stacked = choices.length > 1;

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      visible={dialog !== null}
      animationType="fade"
      onRequestClose={closeDialog}>
      <View className="flex-1 items-center justify-center">
        <Pressable
          className="absolute inset-0 bg-black/[0.36]"
          accessibilityLabel="Fechar"
          onPress={closeDialog}
        />

        {dialog && (
          <Surface
            role="alertdialog"
            aria-label={dialog.title}
            className="w-80 rounded-[28px] px-3.5 pb-3.5 pt-6">
            <View className="gap-2 px-2.5">
              <Heading className="text-xl">{dialog.title}</Heading>
              <Text className="text-base leading-[22px] text-muted">{dialog.message}</Text>
            </View>

            <View className={cn('mt-4', stacked ? 'items-end' : 'flex-row justify-end gap-1')}>
              {(stacked ? [...choices, cancel] : [cancel, ...choices]).map((choice) => (
                <DialogButton key={choice.text} {...choice} />
              ))}
            </View>
          </Surface>
        )}
      </View>
    </Modal>
  );
}

function DialogButton({ text, onPress, destructive }: DialogChoice) {
  return (
    <Pressable
      className="h-11 justify-center rounded-full px-3 hover:bg-fill active:bg-fill"
      accessibilityRole="button"
      onPress={() => {
        closeDialog();
        onPress();
      }}>
      <Text
        className={cn('text-base font-semibold text-primary', destructive && 'text-destructive')}>
        {text}
      </Text>
    </Pressable>
  );
}
