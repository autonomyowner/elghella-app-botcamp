import React from 'react';
import { StyleProp, ViewStyle, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Tappable } from './Tappable';
import { gradients, gradDir, colors } from '../theme/theme';
import { useL } from '../i18n/LangProvider';

/* .btn-acc — accent gradient button with top gloss + lime glow. */
export function GradientButton({
  onPress,
  style,
  radius = 15,
  glow = true,
  children,
}: {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  glow?: boolean;
  children?: React.ReactNode;
}) {
  const { dir } = useL();
  const d = gradDir(dir === 'rtl');
  return (
    <Tappable
      onPress={onPress}
      style={[
        {
          borderRadius: radius,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        },
        glow ? ({ boxShadow: `0px 8px 24px -8px ${colors.glow}` } as any) : null,
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.acc}
        locations={gradients.accLocations}
        start={d.start}
        end={d.end}
        style={StyleSheet.absoluteFill}
      />
      {/* top gloss highlight */}
      <LinearGradient
        colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[StyleSheet.absoluteFill, { bottom: '55%' }]}
      />
      {children}
    </Tappable>
  );
}
