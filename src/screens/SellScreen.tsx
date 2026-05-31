import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { TopBar, Chips, Seg } from '../components/ui';
import { GradientButton } from '../components/GradientButton';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { SALE_CATS } from '../data/mock';
import { useAppNav } from '../navigation/types';

export function SellScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const [cat, setCat] = useState<string>('irrig');
  const [cond, setCond] = useState<'new' | 'used'>('new');

  const fields = [
    { label: lang === 'ar' ? 'عنوان الإعلان' : "Titre de l'annonce", ph: lang === 'ar' ? 'مثال: مضخة غاطسة 5.5 ك.و' : 'ex : Pompe immergée 5.5 kW' },
    { label: lang === 'ar' ? 'السعر (دج)' : 'Prix (DA)', ph: '128 000' },
  ];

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

            {/* text fields (UI-only) */}
            {fields.map((f, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
                  {f.label}
                </Txt>
                <View style={styles.input}>
                  <Txt size={14.5} color={colors.txMut}>
                    {f.ph}
                  </Txt>
                </View>
              </View>
            ))}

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
          <GradientButton onPress={() => nav.goBack()} style={{ paddingVertical: 15, gap: 8 }}>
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
  input: { paddingHorizontal: 15, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line },
});
