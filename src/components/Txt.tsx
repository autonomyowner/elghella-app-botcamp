import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useL } from '../i18n/LangProvider';
import { fontFamily, FontRole } from '../theme/typography';
import { colors } from '../theme/theme';

/* Single text primitive used everywhere instead of <Text>.
   Resolves the weighted font family, RTL writing direction, line-height (from a
   CSS-style multiplier), tabular numerals, and display letter-spacing. */
export type TxtProps = Omit<TextProps, 'role'> & {
  role?: FontRole;
  weight?: number; // 400..800
  size?: number;
  color?: string;
  lh?: number; // line-height multiplier (e.g. 1.25)
  ls?: number; // letterSpacing in px
  align?: TextStyle['textAlign'];
};

export function Txt({
  role = 'body',
  weight = 400,
  size,
  color = colors.tx,
  lh,
  ls,
  align,
  style,
  children,
  ...rest
}: TxtProps) {
  const { dir, lang } = useL();
  const isArabic = lang === 'ar';

  const s: TextStyle = {
    fontFamily: fontFamily(role, weight, isArabic),
    color,
    writingDirection: dir,
    textAlign: align ?? (dir === 'rtl' ? 'right' : 'left'),
  };
  if (size != null) s.fontSize = size;
  if (lh != null && size != null) s.lineHeight = Math.round(size * lh);
  if (ls != null) s.letterSpacing = ls;
  else if (role === 'display' && !isArabic && size != null) {
    s.letterSpacing = +(size * -0.02).toFixed(2); // CSS .display letter-spacing:-0.02em
  }
  if (role === 'num') s.fontVariant = ['tabular-nums'];

  return (
    <Text {...rest} style={[s, style]}>
      {children}
    </Text>
  );
}
