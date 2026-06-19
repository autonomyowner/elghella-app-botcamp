import React, { useState } from 'react';
import { View, TextInput, ScrollView, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthActions } from '@convex-dev/auth/react';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { GradientButton } from '../components/GradientButton';
import { Tappable } from '../components/Tappable';
import { WilayaPicker } from '../components/WilayaPicker';
import { Seg } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import type { Lang } from '../i18n/strings';
import { colors } from '../theme/theme';
import { wilayaByFr, LAUNCH_WILAYAS } from '../data/wilayas';

export function AuthScreen() {
  const { signIn } = useAuthActions();
  const { lang, setLang } = useL();
  const insets = useSafeAreaInsets();
  const [flow, setFlow] = useState<'signIn' | 'signUp'>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wilayaFr, setWilayaFr] = useState<string>(LAUNCH_WILAYAS[0]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) {
      Alert.alert(
        lang === 'ar' ? 'تنبيه' : 'Attention',
        lang === 'ar' ? 'البريد وكلمة السر مطلوبان' : 'Email et mot de passe requis',
      );
      return;
    }
    setBusy(true);
    try {
      const w = wilayaByFr(wilayaFr) ?? { fr: wilayaFr, ar: wilayaFr };
      const params: Record<string, string> =
        flow === 'signUp'
          ? { email: email.trim(), password, flow, name, wilayaFr: w.fr, wilayaAr: w.ar }
          : { email: email.trim(), password, flow };
      await signIn('password', params);
    } catch (e) {
      Alert.alert(
        lang === 'ar' ? 'خطأ' : 'Erreur',
        flow === 'signIn'
          ? lang === 'ar'
            ? 'تعذّر تسجيل الدخول، تحقّق من بياناتك'
            : 'Connexion impossible, vérifiez vos identifiants'
          : lang === 'ar'
            ? 'تعذّر إنشاء الحساب، قد يكون البريد مستعملاً'
            : "Inscription impossible, l'email est peut-être déjà utilisé",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: insets.top + 40, paddingHorizontal: 22, paddingBottom: 40 }}
        >
          {/* language toggle — pick FR / AR before signing in */}
          <View style={{ alignSelf: 'flex-end', width: 150, marginBottom: 22 }}>
            <Seg
              value={lang}
              onChange={(v) => setLang(v as Lang)}
              options={[
                { id: 'fr', label: 'Français' },
                { id: 'ar', label: 'عربية' },
              ]}
            />
          </View>

          <Txt role="display" weight={800} size={32} color={colors.lime} style={{ marginBottom: 6 }}>
            Elghella
          </Txt>
          <Txt size={14.5} color={colors.txDim} style={{ marginBottom: 26 }}>
            {flow === 'signIn'
              ? lang === 'ar'
                ? 'مرحبا بعودتك'
                : 'Bon retour'
              : lang === 'ar'
                ? 'أنشئ حسابك'
                : 'Créez votre compte'}
          </Txt>

          {flow === 'signUp' && (
            <TextInput
              style={styles.input}
              placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
              placeholderTextColor={colors.txMut}
              value={name}
              onChangeText={setName}
            />
          )}
          <TextInput
            style={styles.input}
            placeholder="Email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholderTextColor={colors.txMut}
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder={lang === 'ar' ? 'كلمة السر' : 'Mot de passe'}
            secureTextEntry
            placeholderTextColor={colors.txMut}
            value={password}
            onChangeText={setPassword}
          />

          {flow === 'signUp' && (
            <>
              <Txt weight={600} size={12.5} color={colors.txDim} style={{ marginBottom: 7 }}>
                {lang === 'ar' ? 'الولاية' : 'Wilaya'}
              </Txt>
              <WilayaPicker value={wilayaFr} onChange={setWilayaFr} />
            </>
          )}

          <GradientButton onPress={submit} style={{ paddingVertical: 15, marginTop: 8, opacity: busy ? 0.6 : 1 }}>
            <Txt role="display" weight={700} size={15} color={colors.onAcc}>
              {busy
                ? lang === 'ar'
                  ? '...'
                  : '...'
                : flow === 'signIn'
                  ? lang === 'ar'
                    ? 'دخول'
                    : 'Se connecter'
                  : lang === 'ar'
                    ? 'إنشاء حساب'
                    : "S'inscrire"}
            </Txt>
          </GradientButton>

          <Tappable
            onPress={() => setFlow(flow === 'signIn' ? 'signUp' : 'signIn')}
            style={{ marginTop: 18, alignItems: 'center' }}
          >
            <Txt size={13.5} color={colors.lime}>
              {flow === 'signIn'
                ? lang === 'ar'
                  ? 'ليس لديك حساب؟ سجّل'
                  : "Pas de compte ? S'inscrire"
                : lang === 'ar'
                  ? 'لديك حساب؟ ادخل'
                  : 'Déjà un compte ? Se connecter'}
            </Txt>
          </Tappable>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.tx,
    fontSize: 15,
    marginBottom: 12,
  },
});
