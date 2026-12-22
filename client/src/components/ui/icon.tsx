import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useColors, type ColorName } from '@/hooks/use-colors';

const OUTLINED = {
  back: <Path d="M20 12H4.5M11 5.5L4.5 12l6.5 6.5" />,
  camera: (
    <>
      <Path d="M4.5 7.5h3l1.6-2.3h5.8l1.6 2.3h3c.9 0 1.5.6 1.5 1.5v8.5c0 .9-.6 1.5-1.5 1.5h-15c-.9 0-1.5-.6-1.5-1.5V9c0-.9.6-1.5 1.5-1.5z" />
      <Circle cx={12} cy={13} r={3.5} />
    </>
  ),
  check: <Path d="M5 12.5l4.7 5L19 6.5" />,
  'chevron-down': <Path d="M5.5 9l6.5 6.5L18.5 9" />,
  'chevron-left': <Path d="M15 5l-7 7 7 7" />,
  'chevron-right': <Path d="M9 5l7 7-7 7" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  comment: (
    <Path d="M12 4c5 0 8.8 3.3 8.8 7.5S17 19 12 19c-1 0-1.9-.1-2.8-.4-1.3 1.1-2.9 1.7-4.6 1.8.8-.9 1.2-2 1.3-3.2C4.2 15.8 3.2 13.8 3.2 11.5 3.2 7.3 7 4 12 4z" />
  ),
  drag: <Path d="M4.5 8h15M4.5 12h15M4.5 16h15" />,
  duplicate: (
    <>
      <Rect x={8.5} y={8.5} width={11} height={11} rx={2.8} />
      <Path d="M15.5 5.5c0-1-.8-1-1.8-1H7.3c-1.6 0-2.8 1.2-2.8 2.8v6.4c0 1 0 1.8 1 1.8" />
    </>
  ),
  edit: <Path d="M4.5 19.5l1-4L16.3 4.7a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.5 18.5z" />,
  globe: (
    <>
      <Circle cx={12} cy={12} r={8.7} />
      <Path d="M3.3 12h17.4M12 3.3c2.5 2.5 3.7 5.4 3.7 8.7s-1.2 6.2-3.7 8.7c-2.5-2.5-3.7-5.4-3.7-8.7S9.5 5.8 12 3.3z" />
    </>
  ),
  image: (
    <>
      <Rect x={3.5} y={5} width={17} height={14} rx={3} />
      <Circle cx={8.7} cy={9.7} r={1.5} />
      <Path d="M4 16.5l4.7-4.2 3.6 3.2 3.4-3.3 4.5 4.3" />
    </>
  ),
  like: (
    <Path d="M12 20.3C6.3 16.3 3.2 13 3.2 9.2 3.2 6.4 5.3 4.3 7.9 4.3c1.7 0 3.2.9 4.1 2.4.9-1.5 2.4-2.4 4.1-2.4 2.6 0 4.7 2.1 4.7 4.9 0 3.8-3.1 7.1-8.8 11.1z" />
  ),
  plus: <Path d="M12 4.5v15M4.5 12h15" />,
  reorder: <Path d="M8 19V5M4.5 8.5L8 5l3.5 3.5M16 5v14M12.5 15.5L16 19l3.5-3.5" />,
  search: (
    <>
      <Circle cx={10.5} cy={10.5} r={6.5} />
      <Path d="M15.5 15.5L20.5 20.5" />
    </>
  ),
  send: <Path d="M12 19.5V5M5.5 11.5L12 5l6.5 6.5" />,
  settings: (
    <>
      <Path d="M10 4.77 10.34 2.34 13.66 2.34 14 4.77 15.7 5.47 17.66 4 20 6.34 18.53 8.3 19.23 10 21.66 10.34 21.66 13.66 19.23 14 18.53 15.7 20 17.66 17.66 20 15.7 18.53 14 19.23 13.66 21.66 10.34 21.66 10 19.23 8.3 18.53 6.34 20 4 17.66 5.47 15.7 4.77 14 2.34 13.66 2.34 10.34 4.77 10 5.47 8.3 4 6.34 6.34 4 8.3 5.47z" />
      <Circle cx={12} cy={12} r={3.2} />
    </>
  ),
  timer: (
    <>
      <Circle cx={12} cy={13.3} r={7.7} />
      <Path d="M12 9.3v4.2l2.6 1.8M9.6 2.8h4.8" />
    </>
  ),
  trash: (
    <Path d="M4.5 6.8h15M9.5 6.8V4.5h5v2.3M6.3 6.8l.9 12.7h9.6l.9-12.7M10 10.5v5.5M14 10.5v5.5" />
  ),
  unfollow: (
    <>
      <Circle cx={9.5} cy={8} r={3.7} />
      <Path d="M2.8 19.5c.3-3.4 3-5.5 6.7-5.5 1.3 0 2.5.3 3.5.8M15.5 17.5h6" />
    </>
  ),
};

const FILLED = {
  dots: (
    <>
      <Circle cx={5.5} cy={12} r={1.9} />
      <Circle cx={12} cy={12} r={1.9} />
      <Circle cx={18.5} cy={12} r={1.9} />
    </>
  ),
  dumbbell: (
    <>
      <Rect x={1.3} y={9} width={2.7} height={6} rx={1.2} />
      <Rect x={4.8} y={5.8} width={3.7} height={12.4} rx={1.5} />
      <Rect x={8.5} y={10.7} width={7} height={2.6} />
      <Rect x={15.5} y={5.8} width={3.7} height={12.4} rx={1.5} />
      <Rect x={20} y={9} width={2.7} height={6} rx={1.2} />
    </>
  ),
  home: (
    <Path d="M10.9 3.2a1.65 1.65 0 0 1 2.2 0l7.9 7c.6.5.2 1.5-.6 1.5h-1.2v7.1c0 .9-.7 1.6-1.6 1.6h-3v-5.2c0-.5-.4-.9-.9-.9h-3.4c-.5 0-.9.4-.9.9v5.2h-3c-.9 0-1.6-.7-1.6-1.6v-7.1H3.6c-.8 0-1.2-1-.6-1.5z" />
  ),
  key: (
    <Path d="M8 6.5a5.5 5.5 0 1 0 5.2 7.3h1.6l1.5 1.5 1.6-1.5 1.5 1.5 2.1-2.6-1.7-2.5h-6.6A5.5 5.5 0 0 0 8 6.5zm-1.5 3.9a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z" />
  ),
  liked: (
    <Path d="M12 20.3C6.3 16.3 3.2 13 3.2 9.2 3.2 6.4 5.3 4.3 7.9 4.3c1.7 0 3.2.9 4.1 2.4.9-1.5 2.4-2.4 4.1-2.4 2.6 0 4.7 2.1 4.7 4.9 0 3.8-3.1 7.1-8.8 11.1z" />
  ),
  lock: (
    <Path d="M7.3 10V7.8a4.7 4.7 0 0 1 9.4 0V10h.3c1 0 1.8.8 1.8 1.8v6.4c0 1-.8 1.8-1.8 1.8H7c-1 0-1.8-.8-1.8-1.8v-6.4c0-1 .8-1.8 1.8-1.8zm2 0h5.4V7.8a2.7 2.7 0 0 0-5.4 0z" />
  ),
  people: (
    <>
      <Circle cx={8.8} cy={8.3} r={3.7} />
      <Path d="M1.8 18.3c0-3 3-5 7-5s7 2 7 5c0 .9-.6 1.5-1.5 1.5h-11c-.9 0-1.5-.6-1.5-1.5z" />
      <Path d="M15 12a3.3 3.3 0 1 0-1.7-6.2c.7.9 1 1.9 1 3 0 1.1-.4 2.1-1 2.9.5.2 1.1.3 1.7.3zM17.3 19.3h3.2c.9 0 1.5-.6 1.5-1.4 0-2.5-2.4-4.4-6-4.5 1.3 1.1 2 2.6 2 4.3 0 .6-.2 1.2-.7 1.6z" />
    </>
  ),
  person: (
    <>
      <Circle cx={12} cy={7.5} r={4.3} />
      <Path d="M3.7 19c0-3.6 3.7-5.9 8.3-5.9s8.3 2.3 8.3 5.9c0 1-.7 1.7-1.7 1.7H5.4c-1 0-1.7-.7-1.7-1.7z" />
    </>
  ),
  stop: <Rect x={5.5} y={5.5} width={13} height={13} rx={3.2} />,
  theme: <Path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zm0 2v13a6.5 6.5 0 0 1 0-13z" />,
};

const ICONS = { ...OUTLINED, ...FILLED };

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  color?: ColorName | 'white';
};

export function Icon({ name, size = 22, strokeWidth = 1.9, color = 'foreground' }: IconProps) {
  const colors = useColors();
  const tint = color === 'white' ? '#ffffff' : colors[color];

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(name in FILLED ? { fill: tint } : { fill: 'none', stroke: tint, strokeWidth })}>
      {ICONS[name]}
    </Svg>
  );
}

export function Chevron({ color = 'muted' }: Pick<IconProps, 'color'>) {
  return <Icon name="chevron-right" size={14} strokeWidth={2.8} color={color} />;
}
