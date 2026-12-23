import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { authRequest } from '@/store/auth';

export type PickedImage = { uri: string };

const toFormData = async ({ uri }: PickedImage) => {
  const form = new FormData();

  if (Platform.OS === 'web') {
    form.append('file', await (await fetch(uri)).blob(), 'foto.jpg');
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
