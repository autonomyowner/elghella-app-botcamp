import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useFonts } from 'expo-font';
import { ConvexAuthProvider } from '@convex-dev/auth/react';

import { convex, secureStorage } from './src/convex';
import { LangProvider } from './src/i18n/LangProvider';
import { fontMap } from './src/theme/typography';
import { colors } from './src/theme/theme';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { AppErrorScreen } from './src/components/AppErrorScreen';

export default function App() {
  const [loaded, error] = useFonts(fontMap);
  if (!loaded && !error) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }
  return (
    <ErrorBoundary fallback={<AppErrorScreen />}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ConvexAuthProvider client={convex} storage={secureStorage}>
          <SafeAreaProvider>
            <BottomSheetModalProvider>
              <LangProvider>
                <StatusBar style="light" />
                <RootNavigator />
              </LangProvider>
            </BottomSheetModalProvider>
          </SafeAreaProvider>
        </ConvexAuthProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
