import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon, IconName } from '../components/Icon';
import { Glass } from '../components/Glass';
import { Tappable } from '../components/Tappable';
import { Seg, Tag } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import { colors, gradients } from '../theme/theme';
import type { Lang } from '../i18n/strings';

export function MeScreen() {
  const { t, lang, dir, setLang } = useL();
  const insets = useSafeAreaInsets();

  const menu: [IconName, string][] =
    lang === 'ar'
      ? [['box', 'إعلاناتي'], ['calendar', 'حجوزاتي'], ['heart', 'المفضّلة'], ['chat', 'الرسائل'], ['shield', 'الدفع والأمان'], ['sliders', 'الإعدادات']]
      : [['box', 'Mes annonces'], ['calendar', 'Mes réservations'], ['heart', 'Favoris'], ['chat', 'Messages'], ['shield', 'Paiement & sécurité'], ['sliders', 'Paramètres']];

  const stats: [string, string][] = [
    ['12', lang === 'ar' ? 'إعلان' : 'annonces'],
    ['4.8', lang === 'ar' ? 'تقييم' : 'note'],
    ['37', lang === 'ar' ? 'صفقة' : 'ventes'],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 120 }}>
          <Txt role="display" weight={800} size={28} color="#fff" style={{ marginBottom: 18 }}>
            {t('tab_me')}
          </Txt>

          {/* profile card */}
          <Glass strong style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, marginBottom: 14 }}>
            <View style={styles.avatar}>
              <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Txt role="display" weight={800} size={24} color={colors.onAcc}>
                Y
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt role="display" weight={700} size={18} color="#fff">
                Yacine Meziane
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}>
                <Icon name="pin" size={13} color={colors.txMut} />
                <Txt size={12.5} color={colors.txDim}>
                  {lang === 'ar' ? 'البليدة، الجزائر' : 'Blida, Algérie'}
                </Txt>
              </View>
              <View style={{ marginTop: 6, flexDirection: 'row' }}>
                <Tag ok style={{ paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Icon name="shield" size={11} color={colors.onAcc} />
                  <Txt weight={700} size={11} color={colors.onAcc}>
                    {t('verified')}
                  </Txt>
                </Tag>
              </View>
            </View>
          </Glass>

          {/* stats */}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
            {stats.map((s, i) => (
              <Glass key={i} style={{ flex: 1, borderRadius: 16, padding: 13, alignItems: 'center' }}>
                <Txt role="num" weight={800} size={21} color={colors.lime}>
                  {s[0]}
                </Txt>
                <Txt size={11} color={colors.txMut} style={{ marginTop: 2 }}>
                  {s[1]}
                </Txt>
              </Glass>
            ))}
          </View>

          {/* language toggle (live, no restart) */}
          <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, marginBottom: 14 }}>
            <Icon name="spark" size={20} color={colors.lime} />
            <Txt weight={600} size={14.5} color="#fff" style={{ flex: 1 }}>
              {lang === 'ar' ? 'اللغة' : 'Langue'}
            </Txt>
            <View style={{ width: 128 }}>
              <Seg
                value={lang}
                onChange={(v) => setLang(v as Lang)}
                options={[
                  { id: 'fr', label: 'Français' },
                  { id: 'ar', label: 'عربية' },
                ]}
              />
            </View>
          </Glass>

          {/* menu */}
          <Glass style={{ borderRadius: 18, overflow: 'hidden' }}>
            {menu.map((m, i) => (
              <Tappable key={i} style={[styles.menuRow, i < menu.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.line } : null]}>
                <Icon name={m[0]} size={20} color={colors.lime} />
                <Txt weight={600} size={14.5} color="#fff" style={{ flex: 1 }}>
                  {m[1]}
                </Txt>
                <Icon name={dir === 'rtl' ? 'chevL' : 'chevron'} size={17} color={colors.txMut} />
              </Tappable>
            ))}
          </Glass>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 60, height: 60, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15, paddingVertical: 15 },
});
