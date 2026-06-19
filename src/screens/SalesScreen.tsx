import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { GradientButton } from '../components/GradientButton';
import { SearchBar, Chips } from '../components/ui';
import { SaleCard } from '../components/cards';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { SALE_CATS, type SaleItem } from '../data/mock';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

export function SalesScreen() {
  const { t } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const [cat, setCat] = useState<string>('all');
  const cats = [{ id: 'all', fr: 'Tout', ar: 'الكل', icon: 'grid' }, ...SALE_CATS];
  const rows = useQuery(api.sales.list, { cat: cat === 'all' ? undefined : cat });
  const loading = rows === undefined;
  const list = (rows ?? []).map((s) => ({ ...s, id: s._id }));
  const openSale = (item: SaleItem) => nav.navigate('SaleDetail', { id: item.id });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 120 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Txt role="display" weight={800} size={28} color={colors.tx}>
              {t('tab_sales')}
            </Txt>
            <GradientButton onPress={() => nav.navigate('Sell')} radius={13} style={{ paddingHorizontal: 16, paddingVertical: 10, gap: 6 }}>
              <Icon name="plus" size={18} color={colors.onAcc} />
              <Txt role="display" weight={700} size={13.5} color={colors.onAcc}>
                {t('sell_cta')}
              </Txt>
            </GradientButton>
          </View>

          <SearchBar placeholder={t('search_home')} />

          <View style={{ marginTop: 14, marginBottom: 6, marginHorizontal: -18, paddingHorizontal: 14 }}>
            <Chips items={cats} value={cat} onChange={setCat} withIcon />
          </View>

          <Txt size={12.5} color={colors.txMut} style={{ paddingHorizontal: 4, paddingTop: 8, paddingBottom: 12 }}>
            {loading ? '…' : `${list.length} ${t('results')}`}
          </Txt>

          <View style={styles.grid}>
            {list.map((s) => (
              <View key={s.id} style={{ width: '48%' }}>
                <SaleCard item={s} onOpen={openSale} />
              </View>
            ))}
          </View>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
});
