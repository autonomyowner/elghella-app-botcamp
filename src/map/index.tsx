import React from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { StylizedFarmMap } from './StylizedFarmMap';
import type { MapViewProps } from './MapView.types';

/* Expo Go cannot load native Mapbox, so render the stylized SVG farm map there,
   and the real Mapbox map in dev-client / standalone (APK) builds. The MapboxMap
   module is required lazily so @rnmapbox/maps is never evaluated under Expo Go. */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function MapImpl(props: MapViewProps) {
  if (!isExpoGo) {
    try {
      const { MapboxMap } = require('./MapboxMap');
      return <MapboxMap {...props} />;
    } catch {
      // native module unavailable — fall back to the stylized map
    }
  }
  return <StylizedFarmMap {...props} />;
}
