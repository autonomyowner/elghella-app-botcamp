import React, { useRef, useState } from 'react';
import { View, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Tappable } from '../components/Tappable';
import { TopBar } from '../components/ui';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { useAppNav, RootStackParamList } from '../navigation/types';

export function ChatScreen() {
  const { lang } = useL();
  const insets = useSafeAreaInsets();
  const nav = useAppNav();
  const route = useRoute<RouteProp<RootStackParamList, 'Chat'>>();
  const { conversationId, name } = route.params;
  const cid = conversationId as Id<'conversations'>;
  const messages = useQuery(api.chat.listMessages, { conversationId: cid });
  const send = useMutation(api.chat.sendMessage);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const onSend = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setText('');
    try {
      await send({ conversationId: cid, text: body });
    } catch {
      setText(body); // restore on failure so the user doesn't lose their message
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <View style={{ paddingTop: insets.top + 6 }}>
          <TopBar title={name} onBack={() => nav.goBack()} />
        </View>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={insets.top + 50}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {(messages ?? []).map((m) => (
              <View
                key={m._id}
                style={[styles.bubbleWrap, { alignItems: m.fromMe ? 'flex-end' : 'flex-start' }]}
              >
                <View style={[styles.bubble, m.fromMe ? styles.mine : styles.theirs]}>
                  <Txt size={14.5} color={m.fromMe ? colors.onAcc : colors.tx}>
                    {m.text}
                  </Txt>
                </View>
              </View>
            ))}
            {messages && messages.length === 0 && (
              <Txt size={13} color={colors.txMut} align="center" style={{ marginTop: 40 }}>
                {lang === 'ar' ? 'أرسل أول رسالة' : 'Envoyez le premier message'}
              </Txt>
            )}
          </ScrollView>

          <View style={[styles.composer, { paddingBottom: insets.bottom + 8 }]}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              placeholder={lang === 'ar' ? 'اكتب رسالة…' : 'Écrire un message…'}
              placeholderTextColor={colors.txMut}
              multiline
              onSubmitEditing={onSend}
            />
            <Tappable onPress={onSend} style={[styles.sendBtn, { opacity: text.trim() && !busy ? 1 : 0.5 }]}>
              <Icon name="arrowL" size={20} color={colors.onAcc} style={{ transform: [{ rotate: '180deg' }] }} />
            </Tappable>
          </View>
        </KeyboardAvoidingView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  bubbleWrap: { marginBottom: 8 },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  mine: { backgroundColor: colors.lime, borderBottomRightRadius: 5 },
  theirs: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 5 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: colors.tx,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
