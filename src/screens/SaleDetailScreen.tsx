import React from 'react';
import { View, ScrollView, StyleSheet, Linking, Alert } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon, IconName } from '../components/Icon';
import { Glass } from '../components/Glass';
import { Tappable } from '../components/Tappable';
import { Photo } from '../components/Photo';
import { GradientButton } from '../components/GradientButton';
import { Tag, Rating, SectionHead } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import { colors, gradients } from '../theme/theme';
import { SALE_CATS, fmtDZD, loc } from '../data/mock';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav, RootStackParamList } from '../navigation/types';

export function SaleDetailScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const route = useRoute<RouteProp<RootStackParamList, 'SaleDetail'>>();
  const item = useQuery(api.items.get, {
    table: 'sales',
    id: route.params.id,
  }) as
    | { fr: string; ar: string; cat: string; price: number; tone: string; seller: string; rating: number; cond: { fr: string; ar: string }; wilaya: { fr: string; ar: string }; phone?: string; photoUrls?: string[] }
    | null
    | undefined;

  if (!item) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }
  const cat = SALE_CATS.find((c) => c.id === item.cat);

  const contactSeller = (via: 'call' | 'sms') => {
    if (!item.phone) {
      Alert.alert(
        lang === 'ar' ? 'تنبيه' : 'Info',
        lang === 'ar' ? 'لا يوجد رقم هاتف لهذا الإعلان' : "Aucun numéro de téléphone pour cette annonce",
      );
      return;
    }
    Linking.openURL(`${via === 'call' ? 'tel' : 'sms'}:${item.phone}`).catch(() => {});
  };

  const facts: { icon: IconName; label: string; value: string }[] = [
    { icon: 'pin', label: lang === 'ar' ? 'الولاية' : 'Wilaya', value: loc(item.wilaya, lang) },
    { icon: 'check', label: t('condition'), value: loc(item.cond, lang) },
    { icon: 'leaf', label: t('categories'), value: cat ? loc(cat, lang) : '' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
          {/* hero */}
          <View>
            {item.photoUrls?.length ? (
              <Image source={{ uri: item.photoUrls[0] }} style={{ height: 300 }} contentFit="cover" />
            ) : (
              <Photo icon={(cat?.icon as IconName) || 'leaf'} tone={item.tone} h={300} r={0} />
            )}
            <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Glass strong style={styles.roundBtn}>
                <Tappable onPress={() => nav.goBack()} style={styles.roundBtnInner}>
                  <Icon name="arrowL" size={20} color="#fff" />
                </Tappable>
              </Glass>
              <View style={{ flexDirection: 'row', gap: 9 }}>
                <Glass strong style={styles.roundBtn}>
                  <View style={styles.roundBtnInner}>
                    <Icon name="heart" size={20} color="#fff" />
                  </View>
                </Glass>
                <Glass strong style={styles.roundBtn}>
                  <View style={styles.roundBtnInner}>
                    <Icon name="share" size={19} color="#fff" />
                  </View>
                </Glass>
              </View>
            </View>
          </View>

          {/* content sheet */}
          <View style={{ marginTop: -24, backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 18, paddingTop: 20 }}>
            <Tag>{loc(item.cond, lang)}</Tag>
            <Txt role="display" weight={800} size={23} lh={1.2} color="#fff" style={{ marginTop: 10, marginBottom: 8 }}>
              {loc(item, lang)}
            </Txt>
            <Txt role="num" weight={800} size={26} color={colors.lime}>
              {fmtDZD(item.price)}
            </Txt>

            {/* facts */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 18 }}>
              {facts.map((f, i) => (
                <Glass key={i} style={styles.fact}>
                  <Icon name={f.icon} size={18} color={colors.lime} />
                  <Txt size={10.5} color={colors.txMut} style={{ marginTop: 8 }}>
                    {f.label}
                  </Txt>
                  <Txt weight={700} size={13} color="#fff" style={{ marginTop: 2 }} numberOfLines={1}>
                    {f.value}
                  </Txt>
                </Glass>
              ))}
            </View>

            {/* seller */}
            <SectionHead title={t('owner')} />
            <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 18, marginBottom: 18 }}>
              <View style={styles.sellerAvatar}>
                <LinearGradient colors={gradients.deep} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                <Txt role="display" weight={800} size={18} color="#eafff2">
                  {item.seller[0]}
                </Txt>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Txt weight={700} size={15} color="#fff">
                    {item.seller}
                  </Txt>
                  <Tag ok style={{ paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Icon name="shield" size={11} color={colors.onAcc} />
                    <Txt weight={700} size={11} color={colors.onAcc}>
                      {t('verified')}
                    </Txt>
                  </Tag>
                </View>
                <View style={{ marginTop: 4 }}>
                  <Rating value={item.rating} count={42} sm />
                </View>
              </View>
            </Glass>
          </View>
        </ScrollView>

        {/* sticky contact bar */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 14, paddingBottom: insets.bottom + 12 }}>
          <LinearGradient colors={['transparent', colors.bg]} locations={[0, 0.35]} style={StyleSheet.absoluteFill} pointerEvents="none" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Glass strong style={{ width: 52, borderRadius: 15 }}>
              <Tappable onPress={() => contactSeller('call')} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="phone" size={20} color={colors.lime} />
              </Tappable>
            </Glass>
            <GradientButton onPress={() => contactSeller('sms')} style={{ flex: 1, paddingVertical: 15, gap: 8 }}>
              <Icon name="chat" size={19} color={colors.onAcc} />
              <Txt role="display" weight={700} size={15} color={colors.onAcc}>
                {t('contact_seller')}
              </Txt>
            </GradientButton>
          </View>
        </View>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  roundBtn: { width: 42, height: 42, borderRadius: 14 },
  roundBtnInner: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  fact: { flex: 1, borderRadius: 16, padding: 11, paddingVertical: 13 },
  sellerAvatar: { width: 48, height: 48, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
