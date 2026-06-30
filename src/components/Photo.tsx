import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect, Pattern, Line } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, IconName } from './Icon';
import { Txt } from './Txt';

/* ui.jsx Photo — radial-gradient placeholder + faint product glyph + stripes
   + bottom darkening. Radial gradient/stripes via react-native-svg. */

let _uid = 0;

export function Photo({
  icon = 'leaf',
  tone = '#5D8A84',
  h = 140,
  r = 18,
  label,
  badge,
  children,
  style,
}: {
  icon?: IconName;
  tone?: string;
  h?: number;
  r?: number;
  label?: React.ReactNode;
  badge?: React.ReactNode;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const idRef = React.useRef<number>(0);
  if (idRef.current === 0) idRef.current = ++_uid;
  const id = idRef.current;
  const glyphSize = Math.min(h * 0.7, 120);

  return (
    <View style={[{ height: h, borderRadius: r, overflow: 'hidden' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <RadialGradient id={`g${id}`} cx="25%" cy="15%" r="115%">
            <Stop offset="0" stopColor={tone} />
            <Stop offset="0.92" stopColor="#2E4B49" />
          </RadialGradient>
          <Pattern id={`p${id}`} patternUnits="userSpaceOnUse" width="11" height="11">
            <Line x1="0" y1="11" x2="11" y2="0" stroke="#ffffff" strokeWidth="1" opacity={0.16} />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#g${id})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#p${id})`} />
      </Svg>

      {/* faint product glyph, bottom-right */}
      <View
        style={{
          position: 'absolute',
          right: -14,
          bottom: -14,
          opacity: 0.22,
          transform: [{ rotate: '-8deg' }],
        }}
        pointerEvents="none"
      >
        <Icon name={icon} size={glyphSize} color="rgba(255,255,255,0.85)" stroke={1.4} />
      </View>

      {/* bottom darkening gradient */}
      <LinearGradient
        colors={['transparent', 'rgba(33,58,55,0.38)']}
        locations={[0.4, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {badge}
      {label != null ? (
        <View style={{ position: 'absolute', left: 12, bottom: 10 }} pointerEvents="none">
          {typeof label === 'string' ? (
            <Txt size={12} weight={600} color="rgba(255,255,255,0.92)">
              {label}
            </Txt>
          ) : (
            label
          )}
        </View>
      ) : null}
      {children}
    </View>
  );
}
