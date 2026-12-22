import Svg, { Circle, Path } from 'react-native-svg';

import { useColors, type ColorName } from '@/hooks/use-colors';

type CheckCircleProps = { checked: boolean; size?: number; color?: ColorName };

export function CheckCircle({ checked, size = 26, color = 'button' }: CheckCircleProps) {
  const colors = useColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      {checked ? (
        <>
          <Circle cx={14} cy={14} r={13} fill={colors[color]} />
          <Path
            d="M8.5 14.5l3.8 3.9 7.2-8.3"
            stroke="white"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <Circle cx={14} cy={14} r={12} stroke={colors.muted} strokeWidth={1.8} opacity={0.6} />
      )}
    </Svg>
  );
}
