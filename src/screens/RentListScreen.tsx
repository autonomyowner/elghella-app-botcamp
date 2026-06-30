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
import { MACHINE_KINDS } from '../data/mock';
import { wilayaByFr, LAUNCH_WILAYAS, isLaunchWilaya } from '../data/wilayas';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

// Equipment kinds the renter can choose (drop the "all" filter pseudo-kind).
const KIND_OPTIONS = MACHINE_KINDS.filter((k) => k.id !== 'all');

export function RentListScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();

  const [type, setType] = useState<'machine' | 'cold'>('machine');
  const isCold = type === 'cold';
  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');
  const [kindId, setKindId] = useState<string>('Tracteur');
  const [m3Text, setM3Text] = useState('');
  const [temp, setTemp] = useState('');
  const [phone, setPhone] = useState('');
  const me = useQuery(api.me.profile, {});
  const [wilayaFr, setWilayaFr] = useState<string>(
    me?.wilayaFr && isLaunchWilaya(me.wilayaFr) ? me.wilayaFr : LAUNCH_WILAYAS[0],
  );
  const [busy, setBusy] = useState(false);
  const createMachine = useMutation(api.machines.create);
  const createColdroom = useMutation(api.coldrooms.create);

  const onPriceChange = (txt: string) => {
    const digits = txt.replace(/[^\d]/g, '');
    setPriceText(digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  };

  const price = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const m3 = parseInt(m3Text.replace(/[^\d]/g, ''), 10) || 0;
  const ready = title.trim().length > 0 && price > 0 && (!isCold || m3 > 0);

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
      if (isCold) {
        await createColdroom({
          title: title.trim(),
          m3,
          temp: temp.trim() || (lang === 'ar' ? '0 – 4 °م' : '0 – 4 °C'),
          price,
          wilaya,
          phone: phone.trim() || undefined,
        });
      } else {
        const k = KIND_OPTIONS.find((o) => o.id === kindId) ?? KIND_OPTIONS[0];
        await createMachine({
          title: title.trim(),
          kind: { fr: k.fr, ar: k.ar },
          price,
          wilaya,
          phone: phone.trim() || undefined,
        });
      }
      Alert.alert(
        lang === 'ar' ? 'تم النشر' : 'Publié',
        lang === 'ar' ? 'إعلان الإيجار متاح الآن' : 'Votre offre de location est en ligne',
      );
      nav.goBack();
    } catch (e) {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        lang === 'ar' ? 'تعذّر النشر' : 'Échec de la publication',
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
                ? 'أضف آلتك أو غرفة التبريد ليحجزها المستأجرون بالأيام.'
                : 'Mettez votre machine ou chambre froide en location à la journée.'}
            </Txt>

            {/* type */}
            {fieldLabel('Type', 'النوع')}
            <View style={{ marginBottom: 16 }}>
              <Seg
                value={type}
                onChange={setType}
                options={[
                  { id: 'machine', label: lang === 'ar' ? 'آلة' : 'Machine', icon: 'tractor' },
                  { id: 'cold', label: lang === 'ar' ? 'غرفة تبريد' : 'Chambre froide', icon: 'snow' },
                ]}
              />
            </View>

            {/* title */}
            {fieldLabel("Titre de l'annonce", 'عنوان الإعلان')}
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder={isCold ? (lang === 'ar' ? 'مثال: غرفة تبريد 80 م³' : 'ex : Chambre froide 80 m³') : lang === 'ar' ? 'مثال: جرار 90 حصان' : 'ex : Tracteur 90 CV'}
              placeholderTextColor={colors.txMut}
            />

            {/* machine kind */}
            {!isCold && (
              <>
                {fieldLabel('Type de machine', 'نوع الآلة')}
                <View style={{ marginHorizontal: -18, paddingHorizontal: 14, marginBottom: 14, marginTop: -2 }}>
                  <Chips items={KIND_OPTIONS} value={kindId} onChange={setKindId} />
                </View>
              </>
            )}

            {/* cold-room capacity + temp */}
            {isCold && (
              <>
                {fieldLabel('Capacité (m³)', 'السعة (م³)')}
                <TextInput
                  style={styles.input}
                  value={m3Text}
                  onChangeText={(x) => setM3Text(x.replace(/[^\d]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="80"
                  placeholderTextColor={colors.txMut}
                />
                {fieldLabel('Température', 'درجة الحرارة')}
                <TextInput
                  style={styles.input}
                  value={temp}
                  onChangeText={setTemp}
                  placeholder={lang === 'ar' ? '0 – 4 °م' : '0 – 4 °C'}
                  placeholderTextColor={colors.txMut}
                />
              </>
            )}

            {/* price per day */}
            {fieldLabel(isCold ? 'Prix (DA · m³ · jour)' : 'Prix par jour (DA)', isCold ? 'السعر (دج · م³ · يوم)' : 'السعر لليوم (دج)')}
            <TextInput
              style={styles.input}
              value={priceText}
              onChangeText={onPriceChange}
              keyboardType="number-pad"
              placeholder={isCold ? '1 800' : '9 000'}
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
