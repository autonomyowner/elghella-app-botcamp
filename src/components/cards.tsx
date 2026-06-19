import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Icon, IconName } from './Icon';
import { Txt } from './Txt';
import { Tappable } from './Tappable';
import { Photo } from './Photo';
import { Rating, Tag } from './ui';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import {
  SALE_CATS,
  fmtDZD,
  loc,
  type SaleItem,
  type Machine,
  type RentItem,
} from '../data/mock';

const glass = { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line } as const;

export function rentIcon(item: RentItem, type: 'rent' | 'cold'): IconName {
  if (type === 'cold') return 'snow';
  const k = (item as Machine).kind?.fr;
  return k === 'Moissonneuse' ? 'truck' : k === 'Pulvérisateur' ? 'drop' : k === 'Semoir' ? 'fert' : 'tractor';
}

/* ── SaleCard (2-col grid) ──────────────────────────────────────── */
export function SaleCard({
  item,
  onOpen,
  wide,
  style,
}: {
  item: SaleItem;
  onOpen: (i: SaleItem) => void;
  wide?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { lang } = useL();
  const cat = SALE_CATS.find((c) => c.id === item.cat);
  return (
    <Tappable onPress={() => onOpen(item)} style={[glass, { borderRadius: 20, overflow: 'hidden' }, style]}>
      {item.photoUrl ? (
        <View style={{ height: wide ? 150 : 118 }}>
          <Image source={{ uri: item.photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={{ position: 'absolute', top: 10, left: 10 }}>
            <Tag>{loc(item.cond, lang)}</Tag>
          </View>
        </View>
      ) : (
        <Photo
          icon={(cat?.icon as IconName) || 'leaf'}
          tone={item.tone}
          h={wide ? 150 : 118}
          r={0}
          badge={
            <View style={{ position: 'absolute', top: 10, left: 10 }}>
              <Tag>{loc(item.cond, lang)}</Tag>
            </View>
          }
        />
      )}
      <View style={{ paddingHorizontal: 13, paddingTop: 11, paddingBottom: 13 }}>
        <Txt weight={700} size={13.5} lh={1.25} color={colors.tx} numberOfLines={2} style={{ minHeight: 34 }}>
          {loc(item, lang)}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7, marginBottom: 9 }}>
          <Icon name="pin" size={13} color={colors.txMut} />
          <Txt size={11.5} color={colors.txMut} numberOfLines={1} style={{ flexShrink: 1 }}>
            {loc(item.wilaya, lang)}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Txt role="num" weight={800} size={15.5} color={colors.lime}>
            {fmtDZD(item.price)}
          </Txt>
          <Rating value={item.rating} sm />
        </View>
      </View>
    </Tappable>
  );
}

/* ── SaleTile (horizontal carousel, fixed 172) ──────────────────── */
export function SaleTile({ item, onOpen }: { item: SaleItem; onOpen: (i: SaleItem) => void }) {
  const { lang } = useL();
  const cat = SALE_CATS.find((c) => c.id === item.cat);
  return (
    <Tappable onPress={() => onOpen(item)} style={[glass, { width: 172, borderRadius: 18, overflow: 'hidden' }]}>
      <Photo icon={(cat?.icon as IconName) || 'leaf'} tone={item.tone} h={104} r={0} />
      <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 }}>
        <Txt weight={700} size={13} lh={1.25} color={colors.tx} numberOfLines={2} style={{ height: 34 }}>
          {loc(item, lang)}
        </Txt>
        <Txt role="num" weight={800} size={14.5} color={colors.lime} style={{ marginTop: 7 }}>
          {fmtDZD(item.price)}
        </Txt>
      </View>
    </Tappable>
  );
}

/* ── RentRow (machine / cold-room list row) ─────────────────────── */
export function RentRow({
  item,
  onOpen,
  selected,
  type = 'rent',
}: {
  item: RentItem;
  onOpen: (i: RentItem) => void;
  selected?: boolean;
  type?: 'rent' | 'cold';
}) {
  const { lang, t } = useL();
  const icon = rentIcon(item, type);
  return (
    <Tappable
      onPress={() => onOpen(item)}
      style={{
        flexDirection: 'row',
        gap: 12,
        padding: 11,
        marginBottom: 10,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: selected ? colors.lime : colors.line,
        backgroundColor: selected ? 'rgba(78,121,117,0.08)' : colors.glass,
      }}
    >
      <Photo
        icon={icon}
        tone={item.avail ? '#5D8A84' : '#9CABA6'}
        h={74}
        r={14}
        style={{ width: 74 }}
        badge={!item.avail ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(33,58,55,0.45)' }]} /> : undefined}
      />
      <View style={{ flex: 1, minWidth: 0, justifyContent: 'space-between', paddingVertical: 2 }}>
        <View>
          <Txt weight={700} size={14.5} lh={1.2} color={colors.tx} numberOfLines={1}>
            {loc(item, lang)}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Icon name="pin" size={12} color={colors.txMut} />
              <Txt size={11.5} color={colors.txMut}>
                {loc(item.wilaya, lang)}
              </Txt>
            </View>
            <Txt role="num" size={11.5} color={colors.txMut}>
              · {item.dist} km
            </Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt>
            <Txt role="num" weight={800} size={15} color={colors.lime}>
              {fmtDZD(item.price)}
            </Txt>
            <Txt size={11} color={colors.txMut}>
              {' '}
              {'priceUnit' in item && item.priceUnit ? loc(item.priceUnit, lang) : t('per_day')}
            </Txt>
          </Txt>
          <Rating value={item.rating} sm />
        </View>
      </View>
    </Tappable>
  );
}
