import { Alert, Platform } from 'react-native';

import { showDialog, type DialogChoice } from '@/store/dialog';

export const chooseAction = (title: string, message: string, choices: DialogChoice[]) => {
  if (Platform.OS === 'web') {
    showDialog({ title, message, choices });
    return;
  }

  const fitsCancel = Platform.OS !== 'android' || choices.length < 3;

  Alert.alert(
    title,
    message,
    [
      ...(fitsCancel ? [{ text: 'Cancelar', style: 'cancel' as const }] : []),
      ...choices.map(({ text, onPress, destructive }) => ({
        text,
        onPress,
        style: destructive ? ('destructive' as const) : ('default' as const),
      })),
    ],
    { cancelable: true }
  );
};

export const showError = (title: string, message: string) => {
  if (Platform.OS === 'web') {
    showDialog({ title, message, choices: [] });
    return;
  }

  Alert.alert(title, message);
};

export const confirmAction = (
  title: string,
  message: string,
  confirmText: string,
  onConfirm: () => void
) => chooseAction(title, message, [{ text: confirmText, onPress: onConfirm, destructive: true }]);
