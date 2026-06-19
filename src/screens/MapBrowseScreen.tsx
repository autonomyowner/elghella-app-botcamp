import React, { useMemo, useRef, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Tappable } from '../components/Tappable';
import { Seg, Chips } from '../components/ui';
import { RentRow, rentIcon } from '../components/cards';
import { MapImpl } from '../map';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { MACHINE_KINDS, type RentItem } from '../data/mock';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

export function MapBrowseScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();

  const [type, setType] = useState<'rent' | 'cold'>('rent');
  const isCold = type === 'cold';

  const [view, setView] = useState<'map' | 'list'>('list');
  const [kind, setKind] = useState<string>('all');
  const [sel, setSel] = useState<string | null>(null);
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => [178, '46%', '90%'], []);

  // machines.list filters by kind server-side; the inactive query is skipped.
  const machineRows = useQuery(api.machines.list, isCold ? 'skip' : { kind });
  const coldRows = useQuery(api.coldrooms.list, isCold ? {} : 'skip');
  const items: RentItem[] = ((isCold ? coldRows : machineRows) ?? []).map((r) => ({
    ...r,
    id: r._id,
  }));

  const openItem = (item: RentItem) => nav.navigate('BookDetail', { id: item.id, kind: type });

  const onMarker = (id: string) => {
    setSel(id);
    if (sheetRef.current) sheetRef.current.snapToIndex(1);
  };

  const countWord = isCold ? (lang === 'ar' ? 'غرفة' : 'chambres') : lang === 'ar' ? 'آلة' : 'machines';

  const SheetHeader = (
    <View style={{ paddingHorizontal: 18, paddingTop: 2, paddingBottom: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 }}>
        <Txt role="display" weight={700} size={16} color={colors.tx} style={{ flexShrink: 1 }}>
          {items.length} {countWord} · {t('near')}
        </Txt>
        <Tappable style={styles.filterBtn}>
          <Icon name="sliders" size={15} color={colors.lime} />
          <Txt weight={600} size={12.5} color={colors.tx}>
            {t('filters')}
          </Txt>
        </Tappable>
      </View>
      {!isCold && (
        <View style={{ marginHorizontal: -2 }}>
          <Chips items={MACHINE_KINDS} value={kind} onChange={setKind} />
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        {/* floating header — what to browse (left) + map toggle (right) */}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50, paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Seg
                value={type}
                onChange={setType}
                options={[
                  { id: 'rent', label: t('seg_machines'), icon: 'tractor' },
                  { id: 'cold', label: t('tab_cold'), icon: 'snow' },
                ]}
              />
            </View>
            <Tappable
              onPress={() => setView((v) => (v === 'map' ? 'list' : 'map'))}
              style={styles.viewBtn}
            >
              <Icon name={view === 'map' ? 'grid' : 'pin'} size={18} color={colors.lime} />
              <Txt weight={700} size={12.5} color={colors.tx}>
                {view === 'map' ? t('list_view') : t('map_view')}
              </Txt>
            </Tappable>
          </View>
        </View>

        {view === 'map' ? (
          <>
            <MapImpl items={items} selected={sel} onSelect={onMarker} kindIcon={(m) => rentIcon(m, type)} />
            <BottomSheet
              ref={sheetRef}
              index={0}
              snapPoints={snapPoints}
              backgroundStyle={styles.sheetBg}
              handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.28)', width: 42 }}
            >
              {SheetHeader}
              <BottomSheetScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }}>
                {items.map((m) => (
                  <RentRow key={m.id} item={m} type={type} selected={sel === m.id} onOpen={openItem} />
                ))}
              </BottomSheetScrollView>
            </BottomSheet>
          </>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: insets.top + 64, paddingHorizontal: 16, paddingBottom: 120 }}
          >
            {!isCold && (
              <View style={{ marginBottom: 12 }}>
                <Chips items={MACHINE_KINDS} value={kind} onChange={setKind} />
              </View>
            )}
            <Txt size={12.5} color={colors.txMut} style={{ paddingHorizontal: 4, paddingBottom: 12 }}>
              {items.length} {t('results')}
            </Txt>
            {items.map((m) => (
              <RentRow key={m.id} item={m} type={type} onOpen={openItem} />
            ))}
          </ScrollView>
        )}

        {/* List your own machine / cold-room for rent */}
        <Tappable onPress={() => nav.navigate('RentList')} style={styles.fab}>
          <Icon name="plus" size={20} color={colors.onAcc} />
          <Txt role="display" weight={700} size={13.5} color={colors.onAcc}>
            {lang === 'ar' ? 'أجّر' : 'Louer'}
          </Txt>
        </Tappable>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.glass,
  },
  sheetBg: { backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 26,
    backgroundColor: colors.lime,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.glass,
  },
});
