import Svg, { Circle, Path } from 'react-native-svg';

import { useColors } from '@/hooks/use-colors';
import { letter } from '@/lib/logo.json';

export function Logo({ size }: { size: number }) {
  const { foreground, background, primary } = useColors();

  return (
    <Svg width={size} height={size} viewBox="-53 -53 106 106" aria-hidden>
      <Path d={letter} fill={foreground} />
      <Circle cx={36.2} cy={14.6} r={19} fill={background} />
      <Circle cx={36.2} cy={14.6} r={14} fill={primary} />
    </Svg>
  );
}
