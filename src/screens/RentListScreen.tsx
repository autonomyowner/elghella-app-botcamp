import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { TopBar, Chips } from '../components/ui';
import { GradientButton } from '../components/GradientButton';
import { WilayaPicker } from '../components/WilayaPicker';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { MACHINE_KINDS } from '../data/mock';
import { wilayaByFr, DEFAULT_WILAYA } from '../data/wilayas';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

// Equipment kinds the renter can choose (drop the "all" filter pseudo-kind).
const KIND_OPTIONS = MACHINE_KINDS.filter((k) => k.id !== 'all');

export function RentListScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();

  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');
  const [kindId, setKindId] = useState<string>('Tracteur');
  const [phone, setPhone] = useState('');
  const me = useQuery(api.me.profile, {});
  const [wilayaFr, setWilayaFr] = useState<string>(me?.wilayaFr ?? DEFAULT_WILAYA);
  const [busy, setBusy] = useState(false);
  const createMachine = useMutation(api.machines.create);

  const onPriceChange = (txt: string) => {
    const digits = txt.replace(/[^\d]/g, '');
    setPriceText(digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  };

  const price = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const ready = title.trim().length > 0 && price > 0;

  const onSubmit = async () => {
    if (busy) return;
    if (!ready) {
      Alert.alert(
        lang === 'ar' ? 'تنبيه' : 'Attention',
        lang === 'ar' ? 'أكمل الحقول المطلوبة' : 'Complétez les champs requis',
      );
      return;
    }
    setBusy(true);
    try {
      const w = wilayaByFr(wilayaFr) ?? { fr: wilayaFr, ar: wilayaFr };
      const wilaya = { fr: w.fr, ar: w.ar };
      const k = KIND_OPTIONS.find((o) => o.id === kindId) ?? KIND_OPTIONS[0];
      await createMachine({
        title: title.trim(),
        kind: { fr: k.fr, ar: k.ar },
        price,
        wilaya,
        phone: phone.trim() || undefined,
      });
      Alert.alert(
        lang === 'ar' ? 'تم النشر' : 'Publié',
        lang === 'ar' ? 'إعلان الإيجار متاح الآن' : 'Votre offre de location est en ligne',
      );
      nav.goBack();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        lang === 'ar' ? `تعذّر النشر\n${msg}` : `Échec de la publication\n${msg}`,
      );
    } finally {
      setBusy(false);
    }
  };

  const fieldLabel = (frTxt: string, arTxt: string) => (
    <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
      {lang === 'ar' ? arTxt : frTxt}
    </Txt>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 140 }}>
          <TopBar title={lang === 'ar' ? 'عرض للإيجار' : 'Proposer en location'} onBack={() => nav.goBack()} />
          <View style={{ paddingHorizontal: 18 }}>
            <Txt size={13} color={colors.txDim} style={{ marginTop: 2, marginBottom: 16 }}>
              {lang === 'ar'
                ? 'أضف آلتك ليحجزها المستأجرون بالأيام.'
                : 'Mettez votre machine en location à la journée.'}
            </Txt>



            {/* title */}
            {fieldLabel("Titre de l'annonce", 'عنوان الإعلان')}
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder={lang === 'ar' ? 'مثال: جرار 90 حصان' : 'ex : Tracteur 90 CV'}
              placeholderTextColor={colors.txMut}
            />

            {/* machine kind */}
            {fieldLabel('Type de machine', 'نوع الآلة')}
            <View style={{ marginHorizontal: -18, paddingHorizontal: 14, marginBottom: 14, marginTop: -2 }}>
              <Chips items={KIND_OPTIONS} value={kindId} onChange={setKindId} />
            </View>

            {fieldLabel('Prix par jour (DA)', 'السعر لليوم (دج)')}
            <TextInput
              style={styles.input}
              value={priceText}
              onChangeText={onPriceChange}
              keyboardType="number-pad"
              placeholder={'9 000'}
              placeholderTextColor={colors.txMut}
            />

            {/* phone */}
            {fieldLabel('Téléphone (facultatif)', 'رقم الهاتف (اختياري)')}
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="0555 12 34 56"
              placeholderTextColor={colors.txMut}
            />

            {/* wilaya */}
            {fieldLabel('Wilaya', 'الولاية')}
            <View style={{ marginHorizontal: -18, paddingHorizontal: 18 }}>
              <WilayaPicker value={wilayaFr} onChange={setWilayaFr} />
            </View>
          </View>
        </ScrollView>

        {/* sticky submit */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 14, paddingBottom: insets.bottom + 12 }}>
          <LinearGradient colors={['transparent', colors.bg]} locations={[0, 0.35]} style={StyleSheet.absoluteFill} pointerEvents="none" />
          <GradientButton onPress={onSubmit} style={{ paddingVertical: 15, gap: 8, opacity: busy || !ready ? 0.55 : 1 }}>
            <Icon name="check" size={19} color={colors.onAcc} />
            <Txt role="display" weight={700} size={15} color={colors.onAcc}>
              {busy ? (lang === 'ar' ? 'جارٍ النشر…' : 'Publication…') : lang === 'ar' ? 'نشر العرض' : "Publier l'offre"}
            </Txt>
          </GradientButton>
        </View>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.tx,
    marginBottom: 14,
  },
});
