import { useColorScheme } from '@/hooks/use-color-scheme';
import palette from '@/lib/colors.json';

export type ColorName = keyof typeof palette.light;

export const useColors = () => palette[useColorScheme()];
