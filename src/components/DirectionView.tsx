import React from 'react';
import { View, ViewProps, ViewStyle } from 'react-native';
import { useL } from '../i18n/LangProvider';

/* Wraps a subtree in Yoga's per-node `direction`, so flexDirection:'row' and
   start/end resolve RTL without I18nManager.forceRTL (no app restart needed). */
export function DirectionView({ style, children, ...rest }: ViewProps) {
  const { dir } = useL();
  return (
    <View {...rest} style={[{ direction: dir } as ViewStyle, style]}>
      {children}
    </View>
  );
}
