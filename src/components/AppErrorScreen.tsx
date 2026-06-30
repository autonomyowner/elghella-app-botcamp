import React from 'react';
import { View, Text } from 'react-native';
import { colors } from '../theme/theme';

/* Last-resort fallback when the whole app fails to render. Plain RN primitives
   only (no theme fonts/providers, which may be the thing that failed) so it is
   guaranteed to paint instead of a blank white screen. */
export function AppErrorScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
      <Text style={{ color: colors.tx, fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 10 }}>
        Elghella
      </Text>
      <Text style={{ color: colors.txDim, fontSize: 14, textAlign: 'center', lineHeight: 21 }}>
        Une erreur est survenue au démarrage. Vérifiez votre connexion internet et rouvrez l'application.
        {'\n'}
        حدث خطأ أثناء بدء التشغيل. تحقّق من اتصالك بالإنترنت وأعد فتح التطبيق.
      </Text>
    </View>
  );
}
