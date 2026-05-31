import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../theme/theme';

/* .glass / .glass-strong.
   RN has no backdrop-filter; on the near-black background a translucent fill
   (plus a subtle top gradient for `strong`) reproduces the look. Callers pass
   borderRadius + padding via `style`. */
export type GlassProps = ViewProps & { strong?: boolean };

export function Glass({ strong, style, children, ...rest }: GlassProps) {
  if (strong) {
    return (
      <View {...rest} style={[styles.strong, style]}>
        <LinearGradient
          colors={gradients.glassStrong}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {children}
      </View>
    );
  }
  return (
    <View {...rest} style={[styles.glass, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
  },
  strong: {
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.line2,
    overflow: 'hidden', // clip the gradient to the caller's borderRadius
  },
});
