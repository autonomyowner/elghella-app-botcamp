import React from 'react';
import { ScrollView } from 'react-native';
import { Tappable } from './Tappable';
import { Txt } from './Txt';
import { useL } from '../i18n/LangProvider';
import { WILAYAS, isLaunchWilaya } from '../data/wilayas';
import { colors } from '../theme/theme';

/* Horizontal chip picker over the known wilayas. Selected value is the FR key
   (the canonical id); callers resolve {fr,ar,coord} via wilayaByFr.
   First-stage launch zones are enabled and shown first; the remaining wilayas
   are greyed out and not selectable (coming soon). */
export function WilayaPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (fr: string) => void;
}) {
  const { lang } = useL();
  // launch zones first, then the rest (greyed out)
  const ordered = [...WILAYAS].sort(
    (a, b) => Number(isLaunchWilaya(b.fr)) - Number(isLaunchWilaya(a.fr)),
  );
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 12 }}
      contentContainerStyle={{ gap: 8 }}
    >
      {ordered.map((w) => {
        const enabled = isLaunchWilaya(w.fr);
        const active = w.fr === value;
        return (
          <Tappable
            key={w.fr}
            onPress={() => enabled && onChange(w.fr)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 12,
              backgroundColor: active ? colors.lime : colors.glass,
              borderWidth: 1,
              borderColor: colors.line,
              opacity: enabled ? 1 : 0.4,
            }}
          >
            <Txt
              size={13}
              weight={600}
              color={active ? colors.onAcc : enabled ? colors.tx : colors.txMut}
            >
              {lang === 'ar' ? w.ar : w.fr}
            </Txt>
          </Tappable>
        );
      })}
    </ScrollView>
  );
}
