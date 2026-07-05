import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Icon, IconName } from './Icon';
import { Txt } from './Txt';
import { Tappable } from './Tappable';
import { Photo } from './Photo';
import { Rating } from './ui';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import {
  fmtDZD,
  loc,
  type Machine,
  type RentItem,
} from '../data/mock';

const glass = { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line } as const;

export function rentIcon(item: RentItem): IconName {
  const k = (item as Machine).kind?.fr;
  return k === 'Moissonneuse' ? 'truck' : k === 'Pulvérisateur' ? 'drop' : k === 'Semoir' ? 'fert' : 'tractor';
}

/* ── RentRow (machine list row) ─────────────────────── */
export function RentRow({
  item,
  onOpen,
  selected,
}: {
  item: RentItem;
  onOpen: (i: RentItem) => void;
  selected?: boolean;
}) {
  const { lang, t } = useL();
  const icon = rentIcon(item);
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
