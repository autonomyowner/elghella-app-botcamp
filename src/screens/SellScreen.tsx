import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { TopBar, Chips, Seg } from '../components/ui';
import { GradientButton } from '../components/GradientButton';
import { WilayaPicker } from '../components/WilayaPicker';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { SALE_CATS } from '../data/mock';
import { wilayaByFr } from '../data/wilayas';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

export function SellScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const [cat, setCat] = useState<string>('irrig');
  const [cond, setCond] = useState<'new' | 'used'>('new');
  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');
  const me = useQuery(api.me.profile, {});
  const [wilayaFr, setWilayaFr] = useState<string>(me?.wilayaFr ?? 'Blida');
  const [busy, setBusy] = useState(false);
  const createSale = useMutation(api.sales.create);

  const onSubmit = async () => {
    if (busy) return;
    const price = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
    if (!title.trim() || price <= 0) {
      Alert.alert(
        lang === 'ar' ? 'تنبيه' : 'Attention',
        lang === 'ar' ? 'أدخل العنوان والسعر' : 'Saisissez un titre et un prix',
      );
      return;
    }
    setBusy(true);
    try {
      const w = wilayaByFr(wilayaFr) ?? { fr: wilayaFr, ar: wilayaFr };
      await createSale({
        title: title.trim(),
        price,
        cat,
        cond: cond === 'new' ? { fr: 'Neuf', ar: 'جديد' } : { fr: 'Occasion', ar: 'مستعمل' },
        wilaya: { fr: w.fr, ar: w.ar },
      });
      nav.goBack();
    } catch (e) {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        lang === 'ar' ? 'تعذّر نشر الإعلان' : "Échec de la publication",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 140 }}>
          <TopBar title={t('post_listing')} onBack={() => nav.goBack()} />
          <View style={{ paddingHorizontal: 18 }}>
            {/* photos */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 18 }}>
              <View style={styles.photoAdd}>
                <Icon name="plus" size={26} color={colors.lime} />
                <Txt weight={600} size={11} color={colors.lime} style={{ marginTop: 6 }}>
                  {lang === 'ar' ? 'صورة' : 'Photo'}
                </Txt>
              </View>
              {[0, 1].map((i) => (
                <View key={i} style={styles.photoSlot} />
              ))}
            </View>

            {/* title */}
            <View style={{ marginBottom: 14 }}>
              <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
                {lang === 'ar' ? 'عنوان الإعلان' : "Titre de l'annonce"}
              </Txt>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder={lang === 'ar' ? 'مثال: مضخة غاطسة 5.5 ك.و' : 'ex : Pompe immergée 5.5 kW'}
                placeholderTextColor={colors.txMut}
              />
            </View>

            {/* price */}
            <View style={{ marginBottom: 14 }}>
              <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
                {lang === 'ar' ? 'السعر (دج)' : 'Prix (DA)'}
              </Txt>
              <TextInput
                style={styles.input}
                value={priceText}
                onChangeText={setPriceText}
                keyboardType="number-pad"
                placeholder="128 000"
                placeholderTextColor={colors.txMut}
              />
            </View>

            {/* wilaya */}
            <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
              {lang === 'ar' ? 'الولاية' : 'Wilaya'}
            </Txt>
            <View style={{ marginHorizontal: -18, paddingHorizontal: 18, marginBottom: 16 }}>
              <WilayaPicker value={wilayaFr} onChange={setWilayaFr} />
            </View>

            {/* category */}
            <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
              {t('categories')}
            </Txt>
            <View style={{ marginHorizontal: -18, paddingHorizontal: 14, marginBottom: 16 }}>
              <Chips items={SALE_CATS} value={cat} onChange={setCat} withIcon />
            </View>

            {/* condition */}
            <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
              {t('condition')}
            </Txt>
            <View style={{ marginBottom: 18 }}>
              <Seg
                value={cond}
                onChange={setCond}
                options={[
                  { id: 'new', label: lang === 'ar' ? 'جديد' : 'Neuf' },
                  { id: 'used', label: lang === 'ar' ? 'مستعمل' : 'Occasion' },
                ]}
              />
            </View>
          </View>
        </ScrollView>

        {/* sticky submit */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 14, paddingBottom: insets.bottom + 12 }}>
          <LinearGradient colors={['transparent', colors.bg]} locations={[0, 0.35]} style={StyleSheet.absoluteFill} pointerEvents="none" />
          <GradientButton onPress={onSubmit} style={{ paddingVertical: 15, gap: 8, opacity: busy ? 0.6 : 1 }}>
            <Icon name="check" size={19} color={colors.onAcc} />
            <Txt role="display" weight={700} size={15} color={colors.onAcc}>
              {t('post_listing')}
            </Txt>
          </GradientButton>
        </View>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  photoAdd: {
    width: 96,
    height: 96,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line2,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSlot: { width: 96, height: 96, borderRadius: 18, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line },
  input: { paddingHorizontal: 15, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line, color: '#fff', fontSize: 14.5 },
});
