import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Tappable } from '../components/Tappable';
import { TopBar, Chips, Seg } from '../components/ui';
import { GradientButton } from '../components/GradientButton';
import { WilayaPicker } from '../components/WilayaPicker';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { SALE_CATS } from '../data/mock';
import { wilayaByFr, LAUNCH_WILAYAS, isLaunchWilaya } from '../data/wilayas';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';
import { useAppNav } from '../navigation/types';

const MAX_PHOTOS = 3;

export function SellScreen() {
  const { t, lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const [cat, setCat] = useState<string>('irrig');
  const [cond, setCond] = useState<'new' | 'used'>('new');
  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');
  const [phone, setPhone] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const me = useQuery(api.me.profile, {});
  const [wilayaFr, setWilayaFr] = useState<string>(
    me?.wilayaFr && isLaunchWilaya(me.wilayaFr) ? me.wilayaFr : LAUNCH_WILAYAS[0],
  );
  const [busy, setBusy] = useState(false);
  const createSale = useMutation(api.sales.create);
  const generateUploadUrl = useMutation(api.sales.generateUploadUrl);

  const pickPhotos = async () => {
    if (photos.length >= MAX_PHOTOS) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 0.7,
    });
    if (!res.canceled) {
      setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS));
    }
  };

  const removePhoto = (uri: string) => setPhotos((p) => p.filter((u) => u !== uri));

  // Live thousands grouping so prices read clearly while typing (onSubmit strips spaces).
  const onPriceChange = (txt: string) => {
    const digits = txt.replace(/[^\d]/g, '');
    setPriceText(digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  };

  const ready = title.trim().length > 0 && (parseInt(priceText.replace(/\s/g, ''), 10) || 0) > 0;

  const uploadPhotos = async (): Promise<Id<'_storage'>[]> => {
    const ids: Id<'_storage'>[] = [];
    for (const uri of photos) {
      const blob = await (await fetch(uri)).blob();
      const uploadUrl = await generateUploadUrl({});
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': blob.type || 'image/jpeg' },
        body: blob,
      });
      if (!result.ok) throw new Error('Upload failed');
      const { storageId } = await result.json();
      ids.push(storageId);
    }
    return ids;
  };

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
      const photoIds = await uploadPhotos();
      const w = wilayaByFr(wilayaFr) ?? { fr: wilayaFr, ar: wilayaFr };
      await createSale({
        title: title.trim(),
        price,
        cat,
        cond: cond === 'new' ? { fr: 'Neuf', ar: 'جديد' } : { fr: 'Occasion', ar: 'مستعمل' },
        wilaya: { fr: w.fr, ar: w.ar },
        phone: phone.trim() || undefined,
        photoIds: photoIds.length ? photoIds : undefined,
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
            <Txt size={13} color={colors.txDim} style={{ marginTop: 2, marginBottom: 16 }}>
              {lang === 'ar' ? 'صورة وعنوان وسعر تكفي للنشر.' : 'Une photo, un titre et un prix suffisent.'}
            </Txt>
            {/* photos */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4, marginBottom: 18 }}>
              {photos.length < MAX_PHOTOS && (
                <Tappable onPress={pickPhotos} style={styles.photoAdd}>
                  <Icon name="plus" size={26} color={colors.lime} />
                  <Txt weight={600} size={11} color={colors.lime} style={{ marginTop: 6 }}>
                    {lang === 'ar' ? 'صورة' : 'Photo'}
                  </Txt>
                </Tappable>
              )}
              {photos.map((uri) => (
                <View key={uri} style={[styles.photoSlot, { overflow: 'hidden' }]}>
                  <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
                  <Tappable onPress={() => removePhoto(uri)} style={styles.photoRemove}>
                    <Icon name="x" size={14} color="#fff" />
                  </Tappable>
                </View>
              ))}
              {Array.from({ length: Math.max(0, MAX_PHOTOS - 1 - photos.length) }).map((_, i) => (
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
                onChangeText={onPriceChange}
                keyboardType="number-pad"
                placeholder="128 000"
                placeholderTextColor={colors.txMut}
              />
            </View>

            {/* phone */}
            <View style={{ marginBottom: 14 }}>
              <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
                {lang === 'ar' ? 'رقم الهاتف (اختياري)' : 'Téléphone (facultatif)'}
              </Txt>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="0555 12 34 56"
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
          <GradientButton onPress={onSubmit} style={{ paddingVertical: 15, gap: 8, opacity: busy || !ready ? 0.55 : 1 }}>
            <Icon name="check" size={19} color={colors.onAcc} />
            <Txt role="display" weight={700} size={15} color={colors.onAcc}>
              {busy ? (lang === 'ar' ? 'جارٍ النشر…' : 'Publication…') : t('post_listing')}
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
  photoRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(33,58,55,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { paddingHorizontal: 15, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line, color: colors.tx, fontSize: 14.5 },
});
