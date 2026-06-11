import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon, IconName } from '../components/Icon';
import { Glass } from '../components/Glass';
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

const heroImg = require('../../assets/emerald-gradient.jpg');

function PillarCard({
  icon,
  title,
  desc,
  tone,
  onPress,
}: {
  icon: IconName;
  title: string;
  desc: string;
  tone: string;
  onPress: () => void;
}) {
  const { dir } = useL();
  return (
    <Tappable onPress={onPress} style={styles.pillar}>
      <View style={styles.pillarIcon}>
        <LinearGradient colors={[tone, '#06281b']} start={{ x: 0.3, y: 0.2 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Icon name={icon} size={28} color="#eafff2" stroke={1.9} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt role="display" weight={700} size={16.5} color="#fff">
          {title}
        </Txt>
        <Txt size={12.5} color={colors.txDim} style={{ marginTop: 3 }}>
          {desc}
        </Txt>
      </View>
      <Icon name={dir === 'rtl' ? 'chevL' : 'chevron'} size={20} color={colors.txMut} />
    </Tappable>
  );
}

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
            <Image source={heroImg} style={StyleSheet.absoluteFill} contentFit="cover" />
            <LinearGradient
              colors={['rgba(4,16,11,0.55)', 'rgba(4,16,11,0.2)', 'rgba(4,16,11,0.95)']}
              locations={[0, 0.4, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Txt size={13} color={colors.txDim}>
                    {t('hi')}{firstName ? `, ${firstName}` : ''} 👋
                  </Txt>
                  <Txt role="display" weight={800} size={27} color="#fff" style={{ marginTop: 2 }}>
                    {t('appName')}
                  </Txt>
                </View>
                <View style={{ flexDirection: 'row', gap: 9 }}>
                  <Glass style={styles.heroBtn}>
                    <Icon name="bell" size={20} color="#fff" />
                    <View style={styles.dot} />
                  </Glass>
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
            {/* pillars */}
            <View style={{ marginTop: 14, marginBottom: 22 }}>
              <SectionHead title={t('pillars')} />
              <View style={{ gap: 11 }}>
                <PillarCard icon="store" tone="#1f8a5f" title={t('p_sales')} desc={t('p_sales_d')} onPress={() => nav.navigate('sales')} />
                <PillarCard icon="tractor" tone="#15705a" title={t('p_rent')} desc={t('p_rent_d')} onPress={() => nav.navigate('rent')} />
                <PillarCard icon="snow" tone="#177a8a" title={t('p_cold')} desc={t('p_cold_d')} onPress={() => nav.navigate('cold')} />
              </View>
            </View>

            {/* near you — machines */}
            <View style={{ marginBottom: 22 }}>
              <SectionHead title={t('near_you')} onAction={() => nav.navigate('rent')} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 11, paddingBottom: 4 }}>
                {nearby.map((m) => (
                  <Tappable key={m.id} onPress={() => nav.navigate('rent')} style={styles.nearCard}>
                    <Photo
                      icon={m.kind.fr === 'Moissonneuse' ? 'truck' : 'tractor'}
                      tone="#15705a"
                      h={96}
                      r={0}
                      badge={
                        <View style={{ position: 'absolute', top: 9, left: 9 }}>
                          <Tag ok>{t('available')}</Tag>
                        </View>
                      }
                    />
                    <View style={{ paddingHorizontal: 11, paddingTop: 9, paddingBottom: 11 }}>
                      <Txt weight={700} size={12.5} color="#fff" numberOfLines={1}>
                        {loc(m, lang)}
                      </Txt>
                      <Txt style={{ marginTop: 5 }}>
                        <Txt role="num" weight={800} size={13.5} color={colors.lime}>
                          {fmtDZD(m.price)}
                        </Txt>
                        <Txt weight={600} size={10.5} color={colors.txMut}>
                          {' '}
                          {t('per_day')}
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
  pillar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  pillarIcon: { width: 54, height: 54, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  heroBtn: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 11, width: 7, height: 7, borderRadius: 99, backgroundColor: colors.lime },
  nearCard: { width: 158, borderRadius: 18, overflow: 'hidden', backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
});
