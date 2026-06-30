import React from 'react';
import { View, ScrollView, StyleSheet, Linking, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthActions } from '@convex-dev/auth/react';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon, IconName } from '../components/Icon';
import { Glass } from '../components/Glass';
import { Tappable } from '../components/Tappable';
import { Seg, Tag } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import { colors, gradients } from '../theme/theme';
import type { Lang } from '../i18n/strings';
import { fmtDZD, loc } from '../data/mock';
import { PRIVACY_URL, TERMS_URL } from '../config';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

export function MeScreen() {
  const { t, lang, dir, setLang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const { signOut } = useAuthActions();
  const deleteAccount = useMutation(api.me.deleteAccount);

  const profile = useQuery(api.me.profile, {});
  const listings = useQuery(api.me.myListings, {}) ?? [];
  const bookings = useQuery(api.me.myBookings, {}) ?? [];

  const displayName = profile?.name?.trim() || (lang === 'ar' ? 'مستخدم' : 'Utilisateur');
  const wilaya = lang === 'ar' ? profile?.wilayaAr : profile?.wilayaFr;

  const menu: [IconName, string, () => void][] = [
    ['shield', lang === 'ar' ? 'سياسة الخصوصية' : 'Politique de confidentialité', () => Linking.openURL(PRIVACY_URL)],
    ['doc', lang === 'ar' ? 'شروط الاستخدام' : "Conditions d'utilisation", () => Linking.openURL(TERMS_URL)],
  ];

  const onDeleteAccount = () => {
    Alert.alert(
      lang === 'ar' ? 'حذف الحساب' : 'Supprimer le compte',
      lang === 'ar'
        ? 'سيتم حذف حسابك وكل بياناتك نهائيًا. لا يمكن التراجع.'
        : 'Votre compte et toutes vos données seront supprimés définitivement. Action irréversible.',
      [
        { text: lang === 'ar' ? 'إلغاء' : 'Annuler', style: 'cancel' },
        {
          text: lang === 'ar' ? 'حذف' : 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount({});
              await signOut();
            } catch {
              Alert.alert(
                lang === 'ar' ? 'خطأ' : 'Erreur',
                lang === 'ar' ? 'تعذّر حذف الحساب' : 'Échec de la suppression',
              );
            }
          },
        },
      ],
    );
  };

  const stats: [string, string][] = [
    [String(listings.length), lang === 'ar' ? 'إعلان' : 'annonces'],
    [String(bookings.length), lang === 'ar' ? 'حجز' : 'réservations'],
    [profile?.verified ? '✓' : '—', lang === 'ar' ? 'موثّق' : 'vérifié'],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 120 }}>
          <Txt role="display" weight={800} size={28} color={colors.tx} style={{ marginBottom: 18 }}>
            {t('tab_me')}
          </Txt>

          {/* profile card */}
          <Glass strong style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, marginBottom: 14 }}>
            <View style={styles.avatar}>
              <LinearGradient colors={gradients.acc} locations={gradients.accLocations} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Txt role="display" weight={800} size={24} color={colors.onAcc}>
                {displayName.charAt(0).toUpperCase()}
              </Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt role="display" weight={700} size={18} color={colors.tx}>
                {displayName}
              </Txt>
              {!!wilaya && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}>
                  <Icon name="pin" size={13} color={colors.txMut} />
                  <Txt size={12.5} color={colors.txDim}>
                    {wilaya}
                  </Txt>
                </View>
              )}
              {profile?.verified && (
                <View style={{ marginTop: 6, flexDirection: 'row' }}>
                  <Tag ok style={{ paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Icon name="shield" size={11} color={colors.onAcc} />
                    <Txt weight={700} size={11} color={colors.onAcc}>
                      {t('verified')}
                    </Txt>
                  </Tag>
                </View>
              )}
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

          {/* messages */}
          <Tappable onPress={() => nav.navigate('Messages')}>
            <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderRadius: 16, marginBottom: 14 }}>
              <Icon name="chat" size={20} color={colors.lime} />
              <Txt weight={600} size={14.5} color={colors.tx} style={{ flex: 1 }}>
                {lang === 'ar' ? 'الرسائل' : 'Messages'}
              </Txt>
              <Icon name="chevron" size={18} color={colors.txMut} />
            </Glass>
          </Tappable>

          {/* language toggle (live, no restart) */}
          <Glass style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, marginBottom: 14 }}>
            <Icon name="spark" size={20} color={colors.lime} />
            <Txt weight={600} size={14.5} color={colors.tx} style={{ flex: 1 }}>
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

          {/* my listings */}
          <View style={{ marginBottom: 14 }}>
            <Txt weight={700} size={14} color={colors.tx} style={{ marginBottom: 8, marginHorizontal: 2 }}>
              {lang === 'ar' ? 'إعلاناتي' : 'Mes annonces'}
            </Txt>
            {listings.length === 0 ? (
              <Tappable onPress={() => nav.navigate('Sell')}>
                <Glass style={{ borderRadius: 16, paddingVertical: 18, alignItems: 'center', gap: 6 }}>
                  <Txt size={12.5} color={colors.txMut}>
                    {lang === 'ar' ? 'لا توجد إعلانات بعد' : 'Aucune annonce pour le moment'}
                  </Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="plus" size={15} color={colors.lime} />
                    <Txt weight={700} size={13} color={colors.lime}>
                      {lang === 'ar' ? 'انشر إعلان' : 'Publier une annonce'}
                    </Txt>
                  </View>
                </Glass>
              </Tappable>
            ) : (
              <Glass style={{ borderRadius: 18, overflow: 'hidden' }}>
                {listings.map((s, i) => (
                  <View key={s._id} style={[styles.dataRow, i < listings.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.line } : null]}>
                    <Icon name="box" size={18} color={colors.lime} />
                    <Txt weight={600} size={13.5} color={colors.tx} style={{ flex: 1 }} numberOfLines={1}>
                      {loc(s, lang)}
                    </Txt>
                    <Txt role="num" weight={700} size={13} color={colors.lime}>
                      {fmtDZD(s.price)}
                    </Txt>
                  </View>
                ))}
              </Glass>
            )}
          </View>

          {/* my bookings */}
          <View style={{ marginBottom: 14 }}>
            <Txt weight={700} size={14} color={colors.tx} style={{ marginBottom: 8, marginHorizontal: 2 }}>
              {lang === 'ar' ? 'حجوزاتي' : 'Mes réservations'}
            </Txt>
            {bookings.length === 0 ? (
              <Tappable onPress={() => nav.navigate('rent')}>
                <Glass style={{ borderRadius: 16, paddingVertical: 18, alignItems: 'center', gap: 6 }}>
                  <Txt size={12.5} color={colors.txMut}>
                    {lang === 'ar' ? 'لا توجد حجوزات بعد' : 'Aucune réservation pour le moment'}
                  </Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="tractor" size={15} color={colors.lime} />
                    <Txt weight={700} size={13} color={colors.lime}>
                      {lang === 'ar' ? 'تصفّح الكراء' : 'Parcourir les locations'}
                    </Txt>
                  </View>
                </Glass>
              </Tappable>
            ) : (
              <Glass style={{ borderRadius: 18, overflow: 'hidden' }}>
                {bookings.map((b, i) => (
                  <View key={b._id} style={[styles.dataRow, i < bookings.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.line } : null]}>
                    <Icon name="calendar" size={18} color={colors.lime} />
                    <View style={{ flex: 1 }}>
                      <Txt weight={600} size={13.5} color={colors.tx} numberOfLines={1}>
                        {loc(b.itemTitle, lang)}
                      </Txt>
                      <Txt role="num" size={11.5} color={colors.txMut}>
                        {b.startDate} → {b.endDate}
                      </Txt>
                    </View>
                  </View>
                ))}
              </Glass>
            )}
          </View>

          {/* menu — legal */}
          <Glass style={{ borderRadius: 18, overflow: 'hidden' }}>
            {menu.map((m, i) => (
              <Tappable key={i} onPress={m[2]} style={[styles.menuRow, i < menu.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.line } : null]}>
                <Icon name={m[0]} size={20} color={colors.lime} />
                <Txt weight={600} size={14.5} color={colors.tx} style={{ flex: 1 }}>
                  {m[1]}
                </Txt>
                <Icon name={dir === 'rtl' ? 'chevL' : 'chevron'} size={17} color={colors.txMut} />
              </Tappable>
            ))}
          </Glass>

          {/* sign out */}
          <Tappable onPress={signOut} style={{ marginTop: 14 }}>
            <Glass style={[styles.menuRow, { borderRadius: 16, borderColor: colors.dangerLine }]}>
              <Icon name="arrowL" size={20} color={colors.danger} />
              <Txt weight={600} size={14.5} color={colors.danger} style={{ flex: 1 }}>
                {lang === 'ar' ? 'تسجيل الخروج' : 'Déconnexion'}
              </Txt>
            </Glass>
          </Tappable>

          {/* delete account (Play policy: in-app account deletion) */}
          <Tappable onPress={onDeleteAccount} style={{ marginTop: 10 }}>
            <View style={[styles.menuRow, { borderRadius: 16, justifyContent: 'center', gap: 8 }]}>
              <Icon name="trash" size={17} color={colors.txMut} />
              <Txt weight={600} size={13} color={colors.txMut}>
                {lang === 'ar' ? 'حذف الحساب' : 'Supprimer le compte'}
              </Txt>
            </View>
          </Tappable>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 60, height: 60, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15, paddingVertical: 15 },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15, paddingVertical: 13 },
});
