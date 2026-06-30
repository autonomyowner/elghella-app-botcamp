import React from 'react';
import { ScrollView } from 'react-native';
import { Tappable } from './Tappable';
import { Txt } from './Txt';
import { useL } from '../i18n/LangProvider';
import { WILAYAS } from '../data/wilayas';
import { colors } from '../theme/theme';

/* Horizontal chip picker over all 58 wilayas. Selected value is the FR key
   (the canonical id); callers resolve {fr,ar,coord} via wilayaByFr. */
export function WilayaPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (fr: string) => void;
}) {
  const { lang } = useL();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 12 }}
      contentContainerStyle={{ gap: 8 }}
    >
      {WILAYAS.map((w) => {
        const active = w.fr === value;
        return (
          <Tappable
            key={w.fr}
            onPress={() => onChange(w.fr)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 12,
              backgroundColor: active ? colors.lime : colors.glass,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Txt
              size={13}
              weight={600}
              color={active ? colors.onAcc : colors.tx}
            >
              {lang === 'ar' ? w.ar : w.fr}
            </Txt>
          </Tappable>
        );
      })}
    </ScrollView>
  );
}
