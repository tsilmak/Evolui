import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { authRequest } from '@/store/auth';

export type PickedImage = { uri: string; mimeType?: string | null; fileName?: string | null };

const toFormData = async ({ uri, mimeType, fileName }: PickedImage) => {
  const form = new FormData();

  if (Platform.OS === 'web') {
    const type = mimeType ?? 'image/jpeg';
    form.append('file', await (await fetch(uri)).blob(), fileName ?? `foto.${type.split('/')[1]}`);
  } else {
    form.append('file', new File(uri) as unknown as Blob);
  }

  return form;
};

export const uploadImage = async (image: PickedImage) => {
  const body = await toFormData(image);
  const { url } = await authRequest<{ url: string }>('/uploads', { method: 'POST', body });
  return url;
};
