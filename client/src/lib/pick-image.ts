import { ImageManipulator } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { showError } from '@/lib/confirm';
import type { PickedImage } from '@/lib/upload';

type PhotoOptions = ImagePicker.ImagePickerOptions & { maxSize?: number };

export const pickFromLibrary = async (
  limit: number,
  { maxSize, ...options }: PhotoOptions = {}
) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    ...options,
  });
  return result.canceled ? [] : shrinkPhotos(result.assets.slice(0, limit), maxSize);
};

export const takePhoto = async ({ maxSize, ...options }: PhotoOptions = {}) => {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) {
    showError('Sem acesso à câmara', 'Permite o acesso à câmara nas definições do telemóvel.');
    return [];
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], ...options });
  return result.canceled ? [] : shrinkPhotos(result.assets, maxSize);
};

async function shrinkPhotos(photos: PickedImage[], maxSize = 1600) {
  const limits = { maxWidth: maxSize, maxHeight: maxSize };
  const smaller: PickedImage[] = [];
  for (const { uri } of photos) {
    const image = await ImageManipulator.manipulate(uri, limits).renderAsync();
    smaller.push(await image.saveAsync({ compress: 0.7 }));
  }
  return smaller;
}
