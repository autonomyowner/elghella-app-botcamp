import React from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { StylizedFarmMap } from './StylizedFarmMap';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { MAPBOX_PUBLIC_TOKEN } from '../config';
import type { MapViewProps } from './MapView.types';

/* Expo Go cannot load native Mapbox, so render the stylized SVG farm map there,
   and the real Mapbox map in dev-client / standalone (APK) builds. The MapboxMap
   module is required lazily so @rnmapbox/maps is never evaluated under Expo Go. */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function MapImpl(props: MapViewProps) {
  // Without a public token the native map can't load tiles; without the native
  // module (Expo Go) it can't load at all. Either way, use the stylized map.
  if (isExpoGo || !MAPBOX_PUBLIC_TOKEN) {
    return <StylizedFarmMap {...props} />;
  }
  let MapboxMap: React.ComponentType<MapViewProps>;
  try {
    MapboxMap = require('./MapboxMap').MapboxMap;
  } catch {
    // native module unavailable — fall back to the stylized map
    return <StylizedFarmMap {...props} />;
  }
  // A render/native error in Mapbox falls back to the stylized map instead of
  // taking down the whole screen.
  return (
    <ErrorBoundary fallback={<StylizedFarmMap {...props} />}>
      <MapboxMap {...props} />
    </ErrorBoundary>
  );
}
