import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, G, Line } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { Icon } from '../components/Icon';
import { Txt } from '../components/Txt';
import { Tappable } from '../components/Tappable';
import { colors, gradients, gradDir } from '../theme/theme';
import { useL } from '../i18n/LangProvider';
import type { MapViewProps } from './MapView.types';
import type { RentItem } from '../data/mock';

/* deterministic field parcels so the "satellite" looks like farmland */
const FIELDS = [
  { p: 'M-20,120 L120,70 200,140 120,230 -20,210 Z', c: '#0e3a27' },
  { p: 'M120,70 L260,40 320,120 200,140 Z', c: '#114a30' },
  { p: 'M200,140 L320,120 360,250 230,260 120,230 Z', c: '#0c3322' },
  { p: 'M320,120 L460,90 480,210 360,250 Z', c: '#125537' },
  { p: 'M-20,210 L120,230 230,260 200,360 40,380 -20,330 Z', c: '#0f4029' },
  { p: 'M230,260 L360,250 480,210 500,360 340,400 200,360 Z', c: '#0b3020' },
  { p: 'M40,380 L200,360 340,400 320,520 120,520 0,470 Z', c: '#114a30' },
  { p: 'M340,400 L500,360 520,520 360,540 320,520 Z', c: '#0e3a27' },
  { p: 'M120,520 L320,520 360,540 340,660 140,660 80,580 Z', c: '#0c3322' },
];

const RIVER = 'M-10,40 C120,120 80,260 200,320 C320,380 280,520 420,600';

function YouAreHere() {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.ease) }), -1, false);
  }, [p]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + p.value * 1.8 }], opacity: 0.7 * (1 - p.value) }));
  return (
    <View style={{ position: 'absolute', left: '50%', top: '40%' }} pointerEvents="none">
      <View style={{ transform: [{ translateX: -8 }, { translateY: -8 }] }}>
        <Animated.View
          style={[{ position: 'absolute', left: -4, top: -4, width: 24, height: 24, borderRadius: 99, backgroundColor: 'rgba(95,164,255,0.5)' }, ring]}
        />
        <View style={{ width: 16, height: 16, borderRadius: 99, backgroundColor: '#5fa4ff', borderWidth: 3, borderColor: '#fff' }} />
      </View>
    </View>
  );
}

function Marker({
  item,
  on,
  icon,
  onPress,
}: {
  item: RentItem;
  on: boolean;
  icon: ReturnType<MapViewProps['kindIcon']>;
  onPress: () => void;
}) {
  const { dir } = useL();
  const [size, setSize] = useState({ w: 56, h: 40 });
  const d = gradDir(dir === 'rtl');
  const pillBg = on ? 'transparent' : item.avail ? 'rgba(10,30,20,0.92)' : 'rgba(10,22,16,0.85)';
  const fg = on ? colors.onAcc : item.avail ? '#eafff2' : colors.txDim;
  return (
    <View style={{ position: 'absolute', left: `${item.x}%`, top: `${item.y}%`, zIndex: on ? 20 : item.avail ? 10 : 5 }}>
      <Tappable
        onPress={onPress}
        onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        style={{ transform: [{ translateX: -size.w / 2 }, { translateY: -size.h }], alignItems: 'center' }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingVertical: 6,
            paddingLeft: 8,
            paddingRight: 11,
            borderRadius: 999,
            overflow: 'hidden',
            borderWidth: on ? 0 : 1,
            borderColor: colors.line2,
            backgroundColor: pillBg,
          }}
        >
          {on && <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={d.start} end={d.end} style={StyleSheet.absoluteFill} />}
          <Icon name={icon} size={15} color={on ? colors.onAcc : colors.lime} />
          <Txt role="num" weight={800} size={12.5} color={fg}>
            {item.price / 1000}k
          </Txt>
        </View>
        {/* pointer */}
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: 6,
            borderRightWidth: 6,
            borderTopWidth: 7,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderTopColor: on ? '#54E59B' : 'rgba(10,30,20,0.92)',
          }}
        />
      </Tappable>
    </View>
  );
}

export function StylizedFarmMap({ items, selected, onSelect, kindIcon }: MapViewProps) {
  const [zoom, setZoom] = useState(1);
  const cz = (d: number) => setZoom((z) => Math.min(1.6, Math.max(0.8, +(z + d).toFixed(2))));

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* base backdrop */}
      <LinearGradient colors={['#0a2317', '#051009']} locations={[0, 0.7]} style={StyleSheet.absoluteFill} />

      {/* terrain (scaled by zoom) */}
      <View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 500 660" preserveAspectRatio="xMidYMid slice">
          {FIELDS.map((f, i) => (
            <Path key={i} d={f.p} fill={f.c} stroke="#061c12" strokeWidth={2} />
          ))}
          {/* crop rows */}
          <G opacity={0.16} stroke="#5fe7a8" strokeWidth={0.8}>
            {Array.from({ length: 14 }).map((_, i) => (
              <Line key={'a' + i} x1={20 + i * 9} y1={80} x2={60 + i * 9} y2={220} />
            ))}
            {Array.from({ length: 12 }).map((_, i) => (
              <Line key={'b' + i} x1={350 + i * 11} y1={380} x2={330 + i * 11} y2={520} />
            ))}
          </G>
          {/* river */}
          <Path d={RIVER} fill="none" stroke="#15506b" strokeWidth={14} strokeLinecap="round" opacity={0.55} />
          <Path d={RIVER} fill="none" stroke="#2d86a8" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          {/* roads */}
          <G stroke="#1d2f25" strokeWidth={9} fill="none" strokeLinecap="round">
            <Path d="M-20,260 L520,210" />
            <Path d="M250,-20 L300,680" />
          </G>
          <G stroke="#3c5446" strokeWidth={1.6} fill="none" strokeDasharray="6,9" strokeLinecap="round">
            <Path d="M-20,260 L520,210" />
            <Path d="M250,-20 L300,680" />
          </G>
        </Svg>
      </View>

      {/* vignette */}
      <LinearGradient
        colors={['transparent', 'rgba(3,9,6,0.75)']}
        locations={[0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <YouAreHere />

      {/* markers */}
      {items.map((m) => (
        <Marker key={m.id} item={m} on={selected === m.id} icon={kindIcon(m)} onPress={() => onSelect(m.id)} />
      ))}

      {/* zoom controls */}
      <View style={styles.zoomCol}>
        <Tappable onPress={() => cz(0.2)} style={[styles.zoomBtn, { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
          <Icon name="plus" size={20} color={colors.tx} />
        </Tappable>
        <Tappable onPress={() => cz(-0.2)} style={styles.zoomBtn}>
          <Icon name="chevDown" size={20} color={colors.tx} />
        </Tappable>
      </View>
      <View style={[styles.zoomBtn, styles.navBtn]}>
        <Icon name="nav" size={19} color={colors.lime} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zoomCol: {
    position: 'absolute',
    right: 14,
    top: 14,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.line2,
  },
  zoomBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  navBtn: {
    position: 'absolute',
    right: 14,
    top: 114,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.line2,
  },
});
