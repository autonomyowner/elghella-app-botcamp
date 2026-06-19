import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Tappable } from '../components/Tappable';
import { Photo } from '../components/Photo';
import { SearchBar, SectionHead, Tag } from '../components/ui';
import { SaleCard } from '../components/cards';
import { useL } from '../i18n/LangProvider';
import { colors, gradients, gradDir } from '../theme/theme';
import { fmtDZD, loc, type SaleItem } from '../data/mock';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

export function HomeScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const openSale = (item: SaleItem) => nav.navigate('SaleDetail', { id: item.id });
  const salesRows = useQuery(api.sales.list, {});
  const machineRows = useQuery(api.machines.list, {});
  const me = useQuery(api.me.profile, {});
  const firstName = me?.name?.trim().split(/\s+/)[0];
  const nearby = (machineRows ?? [])
    .filter((m) => m.avail)
    .slice(0, 4)
    .map((m) => ({ ...m, id: m._id }));
  const featured = (salesRows ?? []).slice(0, 4).map((s) => ({ ...s, id: s._id }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* hero */}
          <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 18, paddingBottom: 26, overflow: 'hidden' }}>
            <LinearGradient
              colors={gradients.hero}
              locations={[0, 0.48, 1]}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Txt size={13} color="rgba(234,245,237,0.8)">
                    {t('hi')}{firstName ? `, ${firstName}` : ''} 👋
                  </Txt>
                  <Txt role="display" weight={800} size={27} color="#fff" style={{ marginTop: 2 }}>
                    {t('appName')}
                  </Txt>
                </View>
                <View style={{ flexDirection: 'row', gap: 9 }}>
                  <View style={styles.heroBtn}>
                    <Icon name="bell" size={20} color="#fff" />
                    <View style={styles.dot} />
                  </View>
                  <View style={[styles.heroBtn, { overflow: 'hidden' }]}>
                    <LinearGradient colors={gradients.acc} locations={gradients.accLocations} {...gradDir(false)} style={StyleSheet.absoluteFill} />
                    <Txt role="display" weight={800} size={16} color={colors.onAcc}>
                      {firstName?.[0]?.toUpperCase() ?? '·'}
                    </Txt>
                  </View>
                </View>
              </View>
              <View style={{ marginTop: 64 }}>
                <SearchBar placeholder={t('search_home')} onPress={() => nav.navigate('sales')} />
              </View>
            </View>
          </View>

          <View style={{ paddingHorizontal: 18, paddingTop: 4 }}>
            {/* near you — machines */}
            <View style={{ marginTop: 18, marginBottom: 22 }}>
              <SectionHead title={t('near_you')} onAction={() => nav.navigate('rent')} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 11, paddingBottom: 4 }}>
                {nearby.map((m) => (
                  <Tappable key={m.id} onPress={() => nav.navigate('rent')} style={styles.nearCard}>
                    <Photo
                      icon={m.kind.fr === 'Moissonneuse' ? 'truck' : 'tractor'}
                      tone="#5D8A84"
                      h={96}
                      r={0}
                      badge={
                        <View style={{ position: 'absolute', top: 9, left: 9 }}>
                          <Tag ok>{t('available')}</Tag>
                        </View>
                      }
                    />
                    <View style={{ paddingHorizontal: 11, paddingTop: 9, paddingBottom: 11 }}>
                      <Txt weight={700} size={12.5} color={colors.tx} numberOfLines={1}>
                        {loc(m, lang)}
                      </Txt>
                      <Txt style={{ marginTop: 5 }}>
                        <Txt role="num" weight={800} size={13.5} color={colors.lime}>
                          {fmtDZD(m.price)}
                        </Txt>
                        <Txt weight={600} size={10.5} color={colors.txMut}>
                          {' '}
                          {m.priceUnit ? loc(m.priceUnit, lang) : t('per_day')}
                        </Txt>
                      </Txt>
                    </View>
                  </Tappable>
                ))}
              </ScrollView>
            </View>

            {/* featured equipment */}
            <View style={{ marginBottom: 14 }}>
              <SectionHead title={t('featured')} onAction={() => nav.navigate('sales')} />
              <View style={styles.grid}>
                {featured.map((s) => (
                  <View key={s.id} style={{ width: '48%' }}>
                    <SaleCard item={s} onOpen={openSale} />
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View style={{ height: 120 }} />
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  dot: { position: 'absolute', top: 10, right: 11, width: 7, height: 7, borderRadius: 99, backgroundColor: '#8FE3C2', borderWidth: 1.5, borderColor: '#2E4B49' },
  nearCard: { width: 158, borderRadius: 18, overflow: 'hidden', backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
});
