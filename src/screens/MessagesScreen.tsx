import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Tappable } from '../components/Tappable';
import { TopBar } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAppNav } from '../navigation/types';

// Short relative time for the inbox ("3h", "2j", "now").
const ago = (ts: number, ar: boolean): string => {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return ar ? 'الآن' : 'maint.';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}${ar ? 'د' : 'min'}`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}${ar ? 'س' : 'h'}`;
  return `${Math.floor(h / 24)}${ar ? 'ي' : 'j'}`;
};

export function MessagesScreen() {
  const { lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const convos = useQuery(api.chat.listConversations, {});

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 120 }}>
          <TopBar title={lang === 'ar' ? 'الرسائل' : 'Messages'} onBack={() => nav.goBack()} />
          <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
            {convos === undefined ? null : convos.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 80, paddingHorizontal: 30 }}>
                <Icon name="chat" size={40} color={colors.txMut} />
                <Txt size={14} color={colors.txDim} align="center" style={{ marginTop: 14 }}>
                  {lang === 'ar'
                    ? 'لا رسائل بعد. تواصل مع مالك آلة أو غرفة تبريد لبدء محادثة.'
                    : "Aucun message. Contactez le propriétaire d'une machine ou chambre froide pour démarrer."}
                </Txt>
              </View>
            ) : (
              convos.map((c) => (
                <Tappable
                  key={c._id}
                  onPress={() => nav.navigate('Chat', { conversationId: c._id, name: c.otherName })}
                  style={styles.row}
                >
                  <View style={styles.avatar}>
                    <Txt role="display" weight={700} size={17} color={colors.lime}>
                      {c.otherName.charAt(0).toUpperCase()}
                    </Txt>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Txt role="display" weight={700} size={15} color={colors.tx} numberOfLines={1} style={{ flexShrink: 1 }}>
                        {c.otherName}
                      </Txt>
                      <Txt size={11} color={colors.txMut}>{ago(c.lastAt, lang === 'ar')}</Txt>
                    </View>
                    <Txt size={13} color={colors.txDim} numberOfLines={1} style={{ marginTop: 2 }}>
                      {c.lastFromMe ? (lang === 'ar' ? 'أنت: ' : 'Vous : ') : ''}
                      {c.lastText || (lang === 'ar' ? 'بدء المحادثة' : 'Démarrer la conversation')}
                    </Txt>
                  </View>
                </Tappable>
              ))
            )}
          </View>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
