import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import Svg, { Path, Rect } from 'react-native-svg';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon, IconName } from '../components/Icon';
import { Glass } from '../components/Glass';
import { Tappable } from '../components/Tappable';
import { Photo } from '../components/Photo';
import { GradientButton } from '../components/GradientButton';
import { Tag, Rating, SectionHead } from '../components/ui';
import { rentIcon } from '../components/cards';
import { useL } from '../i18n/LangProvider';
import { colors, gradients } from '../theme/theme';
import { Alert } from 'react-native';
import { fmtDZD, loc, type ColdRoom } from '../data/mock';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Doc } from '../../convex/_generated/dataModel';
import { useAppNav, RootStackParamList } from '../navigation/types';

const WEEKDAYS = {
  fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
  ar: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
};

export function BookDetailScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const route = useRoute<RouteProp<RootStackParamList, 'BookDetail'>>();
  const { kind } = route.params;
  const isCold = kind === 'cold';
  const raw = useQuery(api.items.get, {
    table: isCold ? 'coldrooms' : 'machines',
    id: route.params.id,
  }) as Doc<'machines'> | Doc<'coldrooms'> | null | undefined;

  const today = 14;
  const [range, setRange] = useState({ start: 16, end: 18 });
  const [vol, setVol] = useState(isCold ? 50 : 1);
  const [booking, setBooking] = useState(false);
  const createBooking = useMutation(api.bookings.create);
  const openConversation = useMutation(api.chat.openConversation);

  const messageOwner = async (ownerId: string, ownerName: string) => {
    try {
      const conversationId = await openConversation({ otherId: ownerId as never });
      nav.navigate('Chat', { conversationId, name: ownerName });
    } catch {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        lang === 'ar' ? 'تعذّر فتح المحادثة' : "Impossible d'ouvrir la conversation",
      );
    }
  };

  if (!raw) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  // Add `id` so the row matches the Machine/ColdRoom shape the UI expects.
  const item = { ...raw, id: raw._id };
  const icon = rentIcon(item, kind);
  const capM3 = isCold ? (item as ColdRoom).m3 : 0;
  const volClamped = isCold ? Math.min(vol, capM3) : vol;

  const sel0 = range.start;
  const sel1 = range.end;
  const days = sel1 - sel0 + 1;
  const total = isCold ? item.price * volClamped * days : item.price * days;

  // Two-tap range picker: 1st tap = start (single day), 2nd later tap = end.
  // Any tap once a full range exists starts a fresh selection.
  const onPickDay = (n: number) => {
    if (n < today || n < 1 || n > 30) return;
    setRange((r) => (r.start === r.end && n > r.start ? { start: r.start, end: n } : { start: n, end: n }));
  };

  // Calendar uses notional day-of-month numbers; derive ISO dates for the record.
  const isoDay = (d: number) => `2026-07-${String(d).padStart(2, '0')}`;

  const confirmBooking = async () => {
    if (booking) return;
    setBooking(true);
    try {
      await createBooking({
        itemId: item._id,
        itemType: isCold ? 'coldroom' : 'machine',
        itemTitle: { fr: item.fr, ar: item.ar },
        startDate: isoDay(sel0),
        endDate: isoDay(sel1),
        capacity: isCold ? volClamped : 1,
      });
      Alert.alert(
        lang === 'ar' ? 'تم الحجز' : 'Réservation enregistrée',
        lang === 'ar' ? 'يمكنك متابعتها في حسابك' : 'Retrouvez-la dans votre compte',
      );
      nav.goBack();
    } catch (e) {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        lang === 'ar' ? 'تعذّر إتمام الحجز' : 'La réservation a échoué',
      );
    } finally {
      setBooking(false);
    }
  };
  const cells = Array.from({ length: 35 }, (_, i) => i - 2);

  const facts: { icon: IconName; k: string; v: string }[] = isCold
    ? [
        { icon: 'box', k: t('capacity'), v: `${(item as ColdRoom).m3} m³` },
        { icon: 'thermo', k: t('temp'), v: (item as ColdRoom).temp },
        { icon: 'pin', k: t('distance'), v: `${item.dist} km` },
      ]
    : [
        { icon: 'pin', k: t('distance'), v: `${item.dist} km` },
        { icon: 'check', k: t('available'), v: item.avail ? '✓' : '—' },
        { icon: 'star', k: t('reviews'), v: String(item.reviews) },
      ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
          {/* hero */}
          <View>
            <Photo icon={icon} tone={isCold ? '#6A938D' : '#5D8A84'} h={250} r={0} />
            <Glass strong style={[styles.backBtn, { top: insets.top + 8 }]}>
              <Tappable onPress={() => nav.goBack()} style={{ width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="arrowL" size={20} color="#fff" />
              </Tappable>
            </Glass>
            <View style={{ position: 'absolute', top: insets.top + 10, right: 16 }}>
              {item.avail ? <Tag ok>{t('available')}</Tag> : <Tag>{lang === 'ar' ? 'غير متوفر' : 'Indisponible'}</Tag>}
            </View>
          </View>

          {/* content */}
          <View style={{ marginTop: -24, backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 18, paddingTop: 20 }}>
            <Txt role="display" weight={800} size={22} color="#fff" style={{ marginBottom: 6 }}>
              {loc(item, lang)}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="pin" size={14} color={colors.txMut} />
                <Txt size={13} color={colors.txDim}>
                  {loc(item.wilaya, lang)}
                </Txt>
              </View>
              <Rating value={item.rating} count={item.reviews} sm />
            </View>

            {/* contact the owner (only for user-listed gear) */}
            {item.ownerId && (
              <Tappable
                onPress={() => messageOwner(item.ownerId as string, item.owner)}
                style={styles.contactBtn}
              >
                <Icon name="chat" size={17} color={colors.lime} />
                <Txt weight={700} size={13.5} color={colors.lime}>
                  {lang === 'ar' ? `مراسلة ${item.owner}` : `Contacter ${item.owner}`}
                </Txt>
              </Tappable>
            )}

            {/* facts */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 18 }}>
              {facts.map((f, i) => (
                <Glass key={i} style={styles.fact}>
                  <Icon name={f.icon} size={18} color={colors.lime} />
                  <Txt size={10.5} color={colors.txMut} style={{ marginTop: 8 }}>
                    {f.k}
                  </Txt>
                  <Txt role="num" weight={700} size={13.5} color={colors.tx} style={{ marginTop: 2 }} numberOfLines={1}>
                    {f.v}
                  </Txt>
                </Glass>
              ))}
            </View>

            {/* mini static map */}
            <View style={styles.miniMap}>
              <LinearGradient colors={['#D7E0DC', '#C3D2CC']} style={StyleSheet.absoluteFill} />
              <Svg width="100%" height="100%" viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice">
                <Path d="M0,80 L120,60 200,90 300,55" stroke="#EEF3F0" strokeWidth={8} fill="none" />
                <Path d="M-10,30 C80,60 60,90 160,100 C240,108 230,60 320,80" stroke="#5D8A84" strokeWidth={4} fill="none" opacity={0.55} />
                {[
                  [60, 40, '#C3D2CC'],
                  [180, 70, '#B5C7C0'],
                  [240, 35, '#AEC6BE'],
                ].map((f, i) => (
                  <Rect key={i} x={f[0] as number} y={f[1] as number} width={46} height={34} rx={4} fill={f[2] as string} stroke="#A9C0B8" />
                ))}
              </Svg>
              <View style={{ position: 'absolute', left: '50%', top: '52%' }}>
                <View style={{ transform: [{ translateX: -16 }, { translateY: -28 }], flexDirection: 'row', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999, overflow: 'hidden' }}>
                  <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                  <Icon name={icon} size={15} color={colors.onAcc} />
                </View>
              </View>
            </View>

            {/* cold: capacity stepper */}
            {isCold && (
              <View style={{ marginBottom: 16 }}>
                <SectionHead title={`${t('capacity')} (m³)`} />
                <Glass style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 }}>
                  <Tappable onPress={() => setVol((v) => Math.max(5, v - 5))}>
                    <Icon name="minusc" size={30} color={colors.lime} />
                  </Tappable>
                  <Txt role="num" weight={800} size={22} color={colors.tx}>
                    {volClamped}<Txt size={13} color={colors.txMut}>m³</Txt>
                  </Txt>
                  <Tappable onPress={() => setVol((v) => Math.min(capM3, v + 5))}>
                    <Icon name="plusc" size={30} color={colors.lime} />
                  </Tappable>
                </Glass>
              </View>
            )}

            {/* dates */}
            <SectionHead title={t('select_dates')} />
            <Txt size={12.5} color={colors.txDim} style={{ marginTop: -4, marginBottom: 10, marginHorizontal: 2 }}>
              {lang === 'ar' ? 'اضغط تاريخ البداية ثم تاريخ النهاية' : 'Touchez la date de début, puis la date de fin'}
            </Txt>
            <Glass style={{ borderRadius: 18, padding: 14, marginBottom: 18 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {WEEKDAYS[lang].map((d, i) => (
                  <View key={'h' + i} style={styles.cell}>
                    <Txt weight={700} size={11} color={colors.txMut} align="center">
                      {d}
                    </Txt>
                  </View>
                ))}
                {cells.map((n, i) => {
                  const valid = n >= 1 && n <= 30;
                  const past = valid && n < today;
                  const inRange = n >= sel0 && n <= sel1;
                  const edge = n === sel0 || n === sel1;
                  const isToday = n === today && !inRange;
                  const txtColor = !valid ? 'transparent' : edge ? colors.onAcc : inRange ? colors.lime : past ? colors.txMut : colors.tx;
                  return (
                    <Tappable
                      key={'c' + i}
                      onPress={() => onPickDay(n)}
                      style={[
                        styles.cell,
                        styles.dayCell,
                        { backgroundColor: edge ? colors.lime : inRange ? 'rgba(78,121,117,0.12)' : 'transparent' },
                        isToday ? styles.todayCell : null,
                        past ? { opacity: 0.45 } : null,
                      ]}
                    >
                      <Txt role="num" weight={edge ? 800 : 600} size={13} color={txtColor} align="center">
                        {valid ? String(n) : ''}
                      </Txt>
                    </Tappable>
                  );
                })}
              </View>
            </Glass>
          </View>
        </ScrollView>

        {/* sticky book bar */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 14, paddingBottom: insets.bottom + 12 }}>
          <LinearGradient colors={['transparent', colors.bg]} locations={[0, 0.3]} style={StyleSheet.absoluteFill} pointerEvents="none" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View>
              <Txt size={11} color={colors.txMut}>
                {days} {lang === 'ar' ? 'أيام' : 'jours'}
                {isCold ? ` · ${volClamped} m³` : ''}
              </Txt>
              <Txt role="num" weight={800} size={20} color={colors.tx}>
                {fmtDZD(total)}
              </Txt>
            </View>
            <GradientButton onPress={confirmBooking} style={{ flex: 1, paddingVertical: 15, gap: 8, opacity: booking ? 0.6 : 1 }}>
              <Icon name="calendar" size={19} color={colors.onAcc} />
              <Txt role="display" weight={700} size={15} color={colors.onAcc}>
                {isCold ? t('book_now') : t('rent_now')}
              </Txt>
            </GradientButton>
          </View>
        </View>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: { position: 'absolute', left: 16, width: 42, height: 42, borderRadius: 14 },
  fact: { flex: 1, borderRadius: 16, padding: 11, paddingVertical: 13 },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.glass,
  },
  miniMap: { height: 120, borderRadius: 18, overflow: 'hidden', marginBottom: 18, borderWidth: 1, borderColor: colors.line },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dayCell: { borderRadius: 10 },
  todayCell: { borderWidth: 1.5, borderColor: 'rgba(78,121,117,0.5)' },
});
