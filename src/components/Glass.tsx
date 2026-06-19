import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { colors } from '../theme/theme';

/* Card surface. On the light "paper" theme these are solid white cards with a
   hairline border; `strong` adds a soft elevation shadow. Callers pass
   borderRadius + padding via `style`. */
export type GlassProps = ViewProps & { strong?: boolean };

export function Glass({ strong, style, children, ...rest }: GlassProps) {
  return (
    <View {...rest} style={[strong ? styles.strong : styles.glass, style]}>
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    boxShadow: '0px 10px 26px -18px rgba(33,58,55,0.30)',
  } as any,
});
