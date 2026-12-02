import * as ImagePicker from 'expo-image-picker';

import { showError } from '@/lib/confirm';

const PICKER_OPTIONS = {
  mediaTypes: ['images'],
  quality: 0.7,
} satisfies ImagePicker.ImagePickerOptions;

export const pickFromLibrary = async (limit: number, options?: ImagePicker.ImagePickerOptions) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    ...PICKER_OPTIONS,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    ...options,
  });
  return result.canceled ? [] : result.assets.slice(0, limit);
};

export const takePhoto = async (options?: ImagePicker.ImagePickerOptions) => {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) {
    showError('Sem acesso à câmara', 'Permite o acesso à câmara nas definições do telemóvel.');
    return [];
  }
  const result = await ImagePicker.launchCameraAsync({ ...PICKER_OPTIONS, ...options });
  return result.canceled ? [] : result.assets;
};
