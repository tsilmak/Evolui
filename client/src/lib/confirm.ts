import { Alert, Platform } from 'react-native';

import { showDialog, type DialogChoice } from '@/store/dialog';

export const chooseAction = (title: string, message: string, choices: DialogChoice[]) => {
  if (Platform.OS !== 'ios') return showDialog({ title, message, choices });

  Alert.alert(title, message, [
    ...choices.map(({ text, onPress, destructive }) => ({
      text,
      onPress,
      style: destructive ? ('destructive' as const) : ('default' as const),
      isPreferred: !destructive,
    })),
    { text: choices.length > 0 ? 'Cancelar' : 'OK', style: 'cancel' },
  ]);
};

export const showError = (title: string, message: string) => chooseAction(title, message, []);

export const confirmAction = (
  title: string,
  message: string,
  confirmText: string,
  onConfirm: () => void
) => chooseAction(title, message, [{ text: confirmText, onPress: onConfirm, destructive: true }]);
