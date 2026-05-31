import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';

/* .tap — press feedback (scale + slight fade), matching the prototype. */
export type TappableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  scale?: number;
};

export function Tappable({ style, scale = 0.96, children, ...rest }: TappableProps) {
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [style, pressed && { transform: [{ scale }], opacity: 0.9 }]}
    >
      {children as React.ReactNode}
    </Pressable>
  );
}
