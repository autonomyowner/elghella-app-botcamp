import React from 'react';
import { View, ScrollView, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, IconName } from './Icon';
import { Txt } from './Txt';
import { Tappable } from './Tappable';
import { useL } from '../i18n/LangProvider';
import { colors, gradients, gradDir } from '../theme/theme';
import type { I18nKey } from '../i18n/strings';

const glass = { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line } as const;

/* ── Rating ─────────────────────────────────────────────────────── */
export function Rating({ value, count, sm }: { value: number; count?: number; sm?: boolean }) {
  const { t } = useL();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Icon name="star" size={sm ? 12 : 14} color={colors.gold} />
      <Txt role="num" weight={600} size={sm ? 11.5 : 13} color={colors.tx}>
        {String(value)}
      </Txt>
      {count != null && (
        <Txt weight={500} size={sm ? 11.5 : 13} color={colors.txMut}>
          ({count} {t('reviews')})
        </Txt>
      )}
    </View>
  );
}

/* ── Tag (pill; `ok` = accent gradient) ─────────────────────────── */
export function Tag({
  children,
  ok,
  style,
}: {
  children: React.ReactNode;
  ok?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { dir } = useL();
  const d = gradDir(dir === 'rtl');
  const txtColor = ok ? colors.onAcc : '#2E4B49';
  const content =
    typeof children === 'string' ? (
      <Txt weight={700} size={11} color={txtColor} ls={0.2}>
        {children}
      </Txt>
    ) : (
      children
    );
  return (
    <View
      style={[
        styles.pill,
        ok ? { overflow: 'hidden' } : { backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: colors.line },
        style,
      ]}
    >
      {ok && (
        <LinearGradient
          colors={gradients.acc}
          locations={gradients.accLocations}
          start={d.start}
          end={d.end}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>{content}</View>
    </View>
  );
}

/* ── SectionHead (title + optional "See all") ───────────────────── */
export function SectionHead({
  title,
  onAction,
  actionKey = 'see_all',
}: {
  title: string;
  onAction?: () => void;
  actionKey?: I18nKey;
}) {
  const { t, dir } = useL();
  return (
    <View style={styles.sectionHead}>
      <Txt role="display" weight={700} size={19} color={colors.tx} style={{ flexShrink: 1 }}>
        {title}
      </Txt>
      {onAction && (
        <Tappable onPress={onAction} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Txt weight={600} size={13.5} color={colors.lime}>
            {t(actionKey)}
          </Txt>
          <Icon name={dir === 'rtl' ? 'chevL' : 'chevron'} size={15} color={colors.lime} />
        </Tappable>
      )}
    </View>
  );
}

/* ── SearchBar (tappable glass bar; opens search/sales) ─────────── */
export function SearchBar({ placeholder, onPress }: { placeholder: string; onPress?: () => void }) {
  return (
    <Tappable
      onPress={onPress}
      style={[glass, { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 16 }]}
    >
      <Icon name="search" size={19} color={colors.txDim} stroke={2} />
      <Txt size={14.5} color={colors.txDim} style={{ flex: 1 }} numberOfLines={1}>
        {placeholder}
      </Txt>
      <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="sliders" size={17} color={colors.tx} />
      </View>
    </Tappable>
  );
}

/* ── Seg (segmented control) ────────────────────────────────────── */
export function Seg<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string; icon?: IconName }[];
}) {
  const { dir } = useL();
  const d = gradDir(dir === 'rtl');
  return (
    <View style={[glass, { flexDirection: 'row', padding: 4, borderRadius: 13, gap: 4 }]}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Tappable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={{ flex: 1, borderRadius: 10, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 10 }}
          >
            {on && (
              <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={d.start} end={d.end} style={StyleSheet.absoluteFill} />
            )}
            {o.icon && <Icon name={o.icon} size={16} color={on ? colors.onAcc : colors.txDim} />}
            <Txt weight={700} size={13} color={on ? colors.onAcc : colors.txDim}>
              {o.label}
            </Txt>
          </Tappable>
        );
      })}
    </View>
  );
}

/* ── Chips (horizontal scroller of pills) ───────────────────────── */
type ChipItem<T extends string> = { id: T; fr?: string; ar?: string; label?: string; icon?: string };
export function Chips<T extends string>({
  items,
  value,
  onChange,
  withIcon,
}: {
  items: ChipItem<T>[];
  value: T;
  onChange: (v: T) => void;
  withIcon?: boolean;
}) {
  const { lang, dir } = useL();
  const d = gradDir(dir === 'rtl');
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 9, paddingHorizontal: 4, paddingVertical: 2 }}
    >
      {items.map((c) => {
        const on = c.id === value;
        const label = (lang === 'ar' ? c.ar : c.fr) ?? c.label ?? '';
        return (
          <Tappable
            key={c.id}
            onPress={() => onChange(c.id)}
            style={[
              styles.chip,
              { borderColor: on ? 'transparent' : colors.line, backgroundColor: on ? undefined : colors.glass, paddingLeft: withIcon ? 11 : 16 },
            ]}
          >
            {on && (
              <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={d.start} end={d.end} style={StyleSheet.absoluteFill} />
            )}
            {withIcon && c.icon && <Icon name={c.icon as IconName} size={16} color={on ? colors.onAcc : colors.lime} />}
            <Txt weight={on ? 700 : 600} size={13} color={on ? colors.onAcc : colors.txDim}>
              {label}
            </Txt>
          </Tappable>
        );
      })}
    </ScrollView>
  );
}

/* ── TopBar (back + title + right slot) ─────────────────────────── */
export function TopBar({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const { dir } = useL();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 }}>
      {onBack && (
        <Tappable onPress={onBack} style={[glass, { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }]}>
          <Icon name={dir === 'rtl' ? 'chevron' : 'arrowL'} size={20} color={colors.tx} />
        </Tappable>
      )}
      <Txt role="display" weight={700} size={19} color={colors.tx} style={{ flex: 1 }}>
        {title}
      </Txt>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingBottom: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 8,
    paddingRight: 16,
  },
});
