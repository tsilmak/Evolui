import BaseIonicons from '@react-native-vector-icons/ionicons';
import { cssInterop } from 'nativewind';
import type { ComponentProps } from 'react';

type IoniconsProps = ComponentProps<typeof BaseIonicons>;

const inheritColor = null as unknown as undefined;

export default function Ionicons({ color = inheritColor, ...props }: IoniconsProps) {
  return <BaseIonicons color={color} {...props} />;
}

cssInterop(Ionicons, { className: 'style' });
