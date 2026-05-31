import React from 'react';
import { View, StyleSheet } from 'react-native';
import Mapbox, { MapView, Camera, MarkerView } from '@rnmapbox/maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from '../components/Icon';
import { Txt } from '../components/Txt';
import { Tappable } from '../components/Tappable';
import { colors, gradients, gradDir } from '../theme/theme';
import { useL } from '../i18n/LangProvider';
import { itemCoord } from '../data/mock';
import { MAPBOX_PUBLIC_TOKEN } from '../config';
import type { MapViewProps } from './MapView.types';

// runs only in dev-client / standalone builds (this module is required lazily)
Mapbox.setAccessToken(MAPBOX_PUBLIC_TOKEN);

// northern Algeria, where the sample listings are
const CENTER: [number, number] = [3.0, 36.3];

export function MapboxMap({ items, selected, onSelect, kindIcon }: MapViewProps) {
  const { dir } = useL();
  const d = gradDir(dir === 'rtl');
  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView style={StyleSheet.absoluteFill} styleURL={Mapbox.StyleURL.Dark} scaleBarEnabled={false} compassEnabled={false}>
        <Camera defaultSettings={{ centerCoordinate: CENTER, zoomLevel: 5.4 }} />
        {items.map((m) => {
          const on = selected === m.id;
          const fg = on ? colors.onAcc : m.avail ? '#eafff2' : colors.txDim;
          return (
            <MarkerView key={m.id} coordinate={itemCoord(m)} allowOverlap anchor={{ x: 0.5, y: 1 }}>
              <Tappable onPress={() => onSelect(m.id)} style={{ alignItems: 'center' }}>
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
                    backgroundColor: on ? 'transparent' : m.avail ? 'rgba(10,30,20,0.95)' : 'rgba(10,22,16,0.9)',
                  }}
                >
                  {on && <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={d.start} end={d.end} style={StyleSheet.absoluteFill} />}
                  <Icon name={kindIcon(m)} size={15} color={on ? colors.onAcc : colors.lime} />
                  <Txt role="num" weight={800} size={12.5} color={fg}>
                    {m.price / 1000}k
                  </Txt>
                </View>
                <View
                  style={{
                    width: 0,
                    height: 0,
                    borderLeftWidth: 6,
                    borderRightWidth: 6,
                    borderTopWidth: 7,
                    borderLeftColor: 'transparent',
                    borderRightColor: 'transparent',
                    borderTopColor: on ? '#54E59B' : 'rgba(10,30,20,0.95)',
                  }}
                />
              </Tappable>
            </MarkerView>
          );
        })}
      </MapView>
    </View>
  );
}
