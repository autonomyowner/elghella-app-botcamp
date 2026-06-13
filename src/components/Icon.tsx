import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { colors } from '../theme/theme';

/* Elghella line-icon set — ported from icons.jsx to react-native-svg.
   Stroke/fill cascade from the wrapping <G>; filled glyphs override per-element. */

type Glyph = (c: string) => React.ReactNode;

const GLYPHS = {
  home: () => <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  store: () => (
    <>
      <Path d="M4 9h16l-1-4H5z" />
      <Path d="M4 9v11h16V9" />
      <Path d="M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3" />
      <Path d="M9.5 20v-5h5v5" />
    </>
  ),
  tractor: () => (
    <>
      <Circle cx="7" cy="16" r="3.5" />
      <Circle cx="18" cy="17" r="2.5" />
      <Path d="M3.5 16h-1M10.5 16h3.5l1-5h3l1 5" />
      <Path d="M14.5 11 13 6H8.5L7 12.5" />
    </>
  ),
  snow: () => (
    <>
      <Path d="M12 2v20M4 7l16 10M20 7 4 17" />
      <Path d="M12 2 9.5 4.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5" />
    </>
  ),
  user: () => (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  ),
  search: () => (
    <>
      <Circle cx="11" cy="11" r="7" />
      <Path d="m20 20-3.2-3.2" />
    </>
  ),
  drop: () => <Path d="M12 3s6 6.4 6 10.5A6 6 0 0 1 6 13.5C6 9.4 12 3 12 3z" />,
  pump: () => (
    <>
      <Rect x="5" y="9" width="9" height="11" rx="1.5" />
      <Path d="M14 12h3l2-2v8M9.5 9V5h3M8 5h3.5" />
    </>
  ),
  green: () => (
    <>
      <Path d="M12 3 4 8v12h16V8z" />
      <Path d="M12 3v17M4 8h16M8 20V11M16 20V11" />
    </>
  ),
  fert: (c) => (
    <>
      <Path d="M8 8h8l1.5 12h-11z" />
      <Path d="M9.5 8V5a2.5 2.5 0 0 1 5 0v3" />
      <Circle cx="10.5" cy="14" r="0.6" fill={c} stroke="none" />
      <Circle cx="13.5" cy="16" r="0.6" fill={c} stroke="none" />
    </>
  ),
  tools: () => (
    <Path d="M14.5 5.5a3.5 3.5 0 0 0-4.8 4.3L4 15.5 8.5 20l5.7-5.7a3.5 3.5 0 0 0 4.3-4.8l-2.4 2.4-2-2z" />
  ),
  sun: () => (
    <>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
    </>
  ),
  pin: () => (
    <>
      <Path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" />
      <Circle cx="12" cy="10" r="2.6" />
    </>
  ),
  star: (c) => (
    <Path
      d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9z"
      fill={c}
      stroke="none"
    />
  ),
  chevron: () => <Path d="m9 5 7 7-7 7" />,
  chevL: () => <Path d="m15 5-7 7 7 7" />,
  chevDown: () => <Path d="m5 9 7 7 7-7" />,
  plus: () => <Path d="M12 5v14M5 12h14" />,
  x: () => <Path d="M6 6l12 12M18 6 6 18" />,
  flag: () => <Path d="M5 21V4h11l-1.5 4L16 12H5" />,
  trash: () => <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  doc: () => <Path d="M6 3h8l4 4v14H6zM14 3v5h4" />,
  filter: () => <Path d="M4 6h16M7 12h10M10 18h4" />,
  sliders: () => (
    <>
      <Path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h7M15 17h5" />
      <Circle cx="16" cy="7" r="2" />
      <Circle cx="8" cy="12" r="2" />
      <Circle cx="13" cy="17" r="2" />
    </>
  ),
  calendar: () => (
    <>
      <Rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <Path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  clock: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Path d="M12 7.5V12l3 2" />
    </>
  ),
  check: () => <Path d="m5 12.5 4.5 4.5L19 7" />,
  shield: (c) => (
    <>
      <Path d="M12 3 5 6v5c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6z" />
      <Path d="m9 12 2 2 4-4" stroke={c} />
    </>
  ),
  heart: () => <Path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7-2.5c0 5.1-7 9.5-7 9.5z" />,
  arrowL: () => <Path d="M19 12H5M11 6l-6 6 6 6" />,
  share: () => (
    <>
      <Circle cx="6" cy="12" r="2.5" />
      <Circle cx="17" cy="6" r="2.5" />
      <Circle cx="17" cy="18" r="2.5" />
      <Path d="M8.2 10.8 14.8 7.2M8.2 13.2l6.6 3.6" />
    </>
  ),
  chat: () => <Path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4V6a1 1 0 0 1 1-1z" />,
  phone: () => <Path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L17 14l5 2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.2 2 2 0 0 1 6 3z" />,
  layers: () => (
    <>
      <Path d="m12 3 9 5-9 5-9-5z" />
      <Path d="m3 13 9 5 9-5" />
    </>
  ),
  thermo: (c) => (
    <>
      <Path d="M11 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z" />
      <Circle cx="13" cy="17" r="1.4" fill={c} stroke="none" />
    </>
  ),
  box: () => (
    <>
      <Path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
      <Path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
    </>
  ),
  nav: () => <Path d="M3 11 21 3l-8 18-2-7z" />,
  plusc: () => (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 8v8M8 12h8" />
    </>
  ),
  minusc: () => (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M8 12h8" />
    </>
  ),
  spark: (c) => (
    <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill={c} stroke="none" />
  ),
  truck: () => (
    <>
      <Rect x="2.5" y="7" width="11" height="9" rx="1" />
      <Path d="M13.5 10h4l3 3v3h-7" />
      <Circle cx="6" cy="17.5" r="1.8" />
      <Circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  leaf: () => <Path d="M5 19c0-9 7-14 14-14 0 9-5 14-14 14zM5 19c3-5 7-8 11-9" />,
  grid: () => (
    <>
      <Rect x="4" y="4" width="7" height="7" rx="1.5" />
      <Rect x="13" y="4" width="7" height="7" rx="1.5" />
      <Rect x="4" y="13" width="7" height="7" rx="1.5" />
      <Rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  bell: () => (
    <>
      <Path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z" />
      <Path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
} satisfies Record<string, Glyph>;

export type IconName = keyof typeof GLYPHS;

export function Icon({
  name,
  size = 24,
  stroke = 2,
  color = colors.tx,
  fill = 'none',
  style,
}: {
  name: IconName;
  size?: number;
  stroke?: number;
  color?: string;
  fill?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const glyph = GLYPHS[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      <G
        fill={fill}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {glyph ? glyph(color) : null}
      </G>
    </Svg>
  );
}
