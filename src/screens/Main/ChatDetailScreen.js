// ═══════════════════════════════════════════════════
//  ChatDetailScreen.js — P2P Encrypted Messaging
//  Self-destruct timer · Screenshot blocker · Glass UI
// ═══════════════════════════════════════════════════

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList,
  StyleSheet, Dimensions, Animated, KeyboardAvoidingView, Image,
  Platform, StatusBar, PanResponder,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';

const { width } = Dimensions.get('window');

// ── Mock messages ─────────────────────────────────
const INITIAL_MSGS = [
  { id: '1', text: 'Connection established',          from: 'system',  time: '9:00 PM',  burn: null },
  { id: '2', text: 'Hey, is this secure?',             from: 'them',    time: '9:01 PM',  burn: null },
  { id: '3', text: 'E2E encrypted. Zero logs.',        from: 'me',      time: '9:02 PM',  burn: null },
  { id: '4', text: 'Good. Send the coordinates.',      from: 'them',    time: '9:03 PM',  burn: 30   },
  { id: '5', text: '28.6139° N, 77.2090° E',           from: 'me',      time: '9:04 PM',  burn: null },
];

const BURN_OPTIONS = [null, 10, 30, 60, 300];
const BURN_LABELS  = ['Off', '10s', '30s', '1m', '5m'];

export default function ChatDetailScreen() {
  const navigation = useNavigation();
  const route      = useRoute();
  const contact    = route.params?.contact ?? { name: 'Unknown', avatarIcon: 'account', online: false };
  const enterStyle = useFadeSlideIn({ distance: 8, duration: 220 });

  const [msgs, setMsgs]           = useState(INITIAL_MSGS);
  const [input, setInput]         = useState('');
  const [burnIdx, setBurnIdx]     = useState(0);
  const [showBurnMenu, setMenu]   = useState(false);
  const [typing, setTyping]       = useState(false);
  const [replyTo, setReplyTo]     = useState(null);

  const listRef  = useRef(null);
  const menuAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => setTyping(true), 1500);
    setTimeout(() => setTyping(false), 4000);
  }, []);

  const toggleMenu = () => {
    setMenu(v => {
      Animated.spring(menuAnim, {
        toValue: v ? 0 : 1, tension: 120, friction: 8, useNativeDriver: true,
      }).start();
      return !v;
    });
  };

  const sendMsg = useCallback(() => {
    if (!input.trim()) return;
    const msg = {
      id: Date.now().toString(), text: input.trim(),
      from: 'me', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      burn: BURN_OPTIONS[burnIdx],
      reply: replyTo ? { text: replyTo.text, from: replyTo.from } : null,
    };
    setMsgs(m => [...m, msg]);
    setInput('');
    setReplyTo(null);
    listRef.current?.scrollToEnd({ animated: true });

    if (msg.burn) {
      setTimeout(() => {
        setMsgs(m => m.map(x => x.id === msg.id ? { ...x, text: 'Message destroyed', burned: true } : x));
      }, msg.burn * 1000);
    }
  }, [input, burnIdx, replyTo]);

  const renderMsg = ({ item }) => {
    if (item.from === 'system') return <SystemMsg text={item.text} />;
    return <BubbleMsg item={item} onReply={(m) => setReplyTo(m)} />;
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />

      <Animated.View style={[{ flex: 1 }, enterStyle]}>
      {/* Top Bar */}
      <View style={s.topBar}>
        <View style={s.topLeft}>
          <MicroTap style={s.backBtn} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Back">
            <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
          </MicroTap>

          <MicroTap style={s.contactInfo} onPress={() => navigation.navigate('Call', { contact })} pressedScale={0.99}>
            <View style={s.topAvatar}>
              {contact.avatarUrl ? (
                <Image source={{ uri: contact.avatarUrl }} style={s.topAvatarImg} />
              ) : (
                <MaterialCommunityIcons name={contact.avatarIcon ?? 'account'} size={20} color={Colors.textPrimary} />
              )}
              {contact.online && <View style={s.onlineDot} />}
            </View>
            <View>
              <Text style={s.contactName}>{contact.name}</Text>
              <Text style={s.contactStatus}>
                {typing ? 'typing...' : contact.online ? '● Online' : 'Last seen recently'}
              </Text>
            </View>
          </MicroTap>
        </View>

        <View style={s.topActions}>
          <MicroTap
            style={s.actionBtn}
            onPress={() => navigation.navigate('Call', { contact, audio: true })}
            accessibilityRole="button"
            accessibilityLabel="Audio call"
          >
            <MaterialCommunityIcons name="phone" size={22} color={Colors.textPrimary} />
          </MicroTap>
          <MicroTap
            style={s.actionBtn}
            onPress={() => navigation.navigate('Call', { contact, video: true })}
            accessibilityRole="button"
            accessibilityLabel="Video call"
          >
            <MaterialCommunityIcons name="video" size={22} color={Colors.textPrimary} />
          </MicroTap>
        </View>
      </View>

      {/* E2E Banner */}
      <View style={s.e2eBanner}>
        <View style={s.e2eRow}>
          <MaterialCommunityIcons name="lock" size={14} color={Colors.textSecondary} />
          <Text style={s.e2eText}>End-to-end encrypted · No logs · P2P</Text>
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={i => i.id}
          renderItem={renderMsg}
          contentContainerStyle={s.msgList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd()}
        />

        {/* Typing indicator */}
        {typing && (
          <View style={s.typingWrap}>
            <TypingDots />
          </View>
        )}

        {/* Burn time selector */}
        {showBurnMenu && (
          <Animated.View style={[s.burnMenu, {
            opacity: menuAnim,
            transform: [{ translateY: menuAnim.interpolate({
              inputRange: [0,1], outputRange: [10, 0],
            })}],
          }]}>
            {BURN_LABELS.map((l, i) => (
              <MicroTap
                key={i}
                style={[s.burnOption, burnIdx === i && s.burnOptionActive]}
                onPress={() => { setBurnIdx(i); setMenu(false); menuAnim.setValue(0); }}
                pressedScale={0.99}
              >
                <Text style={[s.burnOptionText, burnIdx === i && { color: Colors.textPrimary }]}>
                  {l}
                </Text>
              </MicroTap>
            ))}
          </Animated.View>
        )}

        {/* Input Bar */}
        <View style={s.inputBar}>
          {!!replyTo && (
            <View style={s.replyPreview}>
              <View style={s.replyLine} />
              <View style={{ flex: 1 }}>
                <Text style={s.replyTitle}>{replyTo.from === 'me' ? 'You' : contact.name}</Text>
                <Text style={s.replyText} numberOfLines={1}>{replyTo.text}</Text>
              </View>
              <MicroTap style={s.replyClose} onPress={() => setReplyTo(null)} pressedScale={0.98} accessibilityRole="button" accessibilityLabel="Cancel reply">
                <MaterialCommunityIcons name="close" size={18} color={Colors.textSecondary} />
              </MicroTap>
            </View>
          )}

          <View style={s.inputRow}>
            <MicroTap style={s.burnBtn} onPress={toggleMenu} accessibilityRole="button" accessibilityLabel="Burn timer">
              <MaterialCommunityIcons name="fire" size={18} color={Colors.textPrimary} />
              {burnIdx > 0 && (
                <View style={s.burnBadge}>
                  <Text style={s.burnBadgeText}>{BURN_LABELS[burnIdx]}</Text>
                </View>
              )}
            </MicroTap>

            <TextInput
              style={s.input}
              placeholder="Encrypted message..."
              placeholderTextColor={Colors.textTertiary}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={1000}
            />

            <MicroTap style={s.attachBtn} accessibilityRole="button" accessibilityLabel="Attach">
              <MaterialCommunityIcons name="paperclip" size={20} color={Colors.textSecondary} />
            </MicroTap>

            <MicroTap
              style={[s.sendBtn, !input.trim() && s.sendBtnDisabled]}
              onPress={sendMsg}
              disabled={!input.trim()}
              pressedScale={0.98}
              accessibilityRole="button"
              accessibilityLabel="Send"
            >
              <MaterialCommunityIcons name="send" size={18} color={Colors.textDark} />
            </MicroTap>
          </View>
        </View>
      </KeyboardAvoidingView>
      </Animated.View>
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────

function BubbleMsg({ item, onReply }) {
  const isMe = item.from === 'me';
  const [countdown, setCountdown] = useState(item.burn);
  const dragX = useRef(new Animated.Value(0)).current;
  const armed = useRef(false);

  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => {
        const dx = Math.abs(g.dx);
        const dy = Math.abs(g.dy);
        if (dx < 10) return false;
        return dx > dy * 1.6;
      },
      onPanResponderMove: (_, g) => {
        const dir = isMe ? -1 : 1;
        const x = Math.min(72, Math.max(0, g.dx * dir));
        dragX.setValue(x * dir);
        if (x > 46) armed.current = true;
      },
      onPanResponderRelease: () => {
        if (armed.current) {
          armed.current = false;
          onReply?.(item);
        }
        Animated.spring(dragX, { toValue: 0, useNativeDriver: true, speed: 24, bounciness: 0 }).start();
      },
      onPanResponderTerminate: () => {
        armed.current = false;
        Animated.spring(dragX, { toValue: 0, useNativeDriver: true, speed: 24, bounciness: 0 }).start();
      },
    })
  ).current;

  useEffect(() => {
    if (!item.burn || item.burned) return;
    const iv = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(iv);
  }, [item.burn]);

  return (
    <View style={[s.msgRow, isMe ? s.msgRowMe : s.msgRowThem]}>
      <View style={s.swipeWrap}>
        <View style={[s.replyHint, isMe ? { right: 0 } : { left: 0 }]}>
          <MaterialCommunityIcons name="reply" size={16} color={Colors.textTertiary} />
        </View>
        <Animated.View
          {...responder.panHandlers}
          style={[
            s.bubble,
            isMe ? s.bubbleMe : s.bubbleThem,
            item.burned && s.bubbleBurned,
            { transform: [{ translateX: dragX }] },
          ]}
        >
          {!!item.reply && (
            <View style={s.replyInline}>
              <View style={s.replyLine} />
              <View style={{ flex: 1 }}>
                <Text style={s.replyTitle}>{item.reply.from === 'me' ? 'You' : 'Reply'}</Text>
                <Text style={s.replyText} numberOfLines={1}>{item.reply.text}</Text>
              </View>
            </View>
          )}
          <Text style={[s.bubbleText, item.burned && { color: Colors.textTertiary }]}>
            {item.text}
          </Text>
          <View style={s.bubbleMeta}>
            {item.burn && !item.burned && countdown > 0 && (
              <View style={s.burnCountdownRow}>
                <MaterialCommunityIcons name="fire" size={12} color={Colors.textSecondary} />
                <Text style={s.burnCountdown}>{countdown}s</Text>
              </View>
            )}
            <Text style={s.bubbleTime}>{item.time}</Text>
            {isMe && <MaterialCommunityIcons name="check-all" size={12} color={Colors.textSecondary} />}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

function SystemMsg({ text }) {
  return (
    <View style={s.systemMsg}>
      <Text style={s.systemText}>{text}</Text>
    </View>
  );
}

function TypingDots() {
  const dots = [useRef(new Animated.Value(0)).current,
                useRef(new Animated.Value(0)).current,
                useRef(new Animated.Value(0)).current];
  useEffect(() => {
    const anim = Animated.loop(Animated.stagger(200, dots.map(d =>
      Animated.sequence([
        Animated.timing(d, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(d, { toValue: 0, duration: 300, useNativeDriver: true }),
      ])
    )));
    anim.start();
    return () => anim.stop();
  }, []);
  return (
    <View style={s.typingDots}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={[s.typingDot, { opacity: d }]} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb1: {
    position: 'absolute', top: 50, right: -60,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: Colors.orbs.purple,
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 8, paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.glass.bg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.glass.border,
    justifyContent: 'space-between',
    gap: 10,
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  backBtn: { padding: 4 },
  contactInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  topAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.glass.bgStrong,
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  topAvatarImg: { width: '100%', height: '100%' },
  onlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: Colors.textPrimary,
    borderWidth: 1.5, borderColor: Colors.dark.background,
  },
  contactName: { color: Colors.textPrimary, fontWeight: '700', fontSize: 15 },
  contactStatus: { color: Colors.textTertiary, fontSize: 11, marginTop: 1 },
  topActions: { flexDirection: 'row', gap: 8, marginLeft: 10 },
  actionBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  e2eBanner: {
    backgroundColor: Colors.glass.bg,
    paddingVertical: 6,
    borderBottomWidth: 0.5, borderBottomColor: Colors.glass.border,
    alignItems: 'center',
  },
  e2eRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  e2eText: { color: Colors.textSecondary, fontSize: 11, letterSpacing: 0.5 },
  msgList: { padding: 16, paddingBottom: 8, gap: 8 },
  msgRow: { flexDirection: 'row' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgRowThem: { justifyContent: 'flex-start' },
  swipeWrap: { position: 'relative' },
  replyHint: {
    position: 'absolute',
    top: 8,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  bubble: {
    maxWidth: width * 0.72, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 0.5,
  },
  bubbleMe: {
    backgroundColor: Colors.glass.bgStrong,
    borderColor: Colors.glass.borderStrong,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: Colors.glass.bgMedium,
    borderColor: Colors.glass.border,
    borderBottomLeftRadius: 4,
  },
  bubbleBurned: {
    backgroundColor: Colors.glass.bg,
    borderColor: Colors.glass.border,
  },
  bubbleText: { color: Colors.textPrimary, fontSize: 14, lineHeight: 20 },
  bubbleMeta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    marginTop: 4, gap: 4,
  },
  bubbleTime: { color: Colors.textTertiary, fontSize: 10 },
  burnCountdown: { color: Colors.textSecondary, fontSize: 10, fontWeight: '700' },
  burnCountdownRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  systemMsg: { alignItems: 'center', marginVertical: 8 },
  systemText: {
    color: Colors.textTertiary, fontSize: 11,
    backgroundColor: Colors.glass.bg,
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 10, borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  typingWrap: { paddingLeft: 20, paddingBottom: 8 },
  typingDots: {
    flexDirection: 'row', gap: 5, alignItems: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10,
    alignSelf: 'flex-start', borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  typingDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.textSecondary,
  },
  burnMenu: {
    position: 'absolute', bottom: 80, left: 20,
    flexDirection: 'row', gap: 8,
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, padding: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    zIndex: 10,
  },
  burnOption: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12, backgroundColor: Colors.glass.bgMedium,
  },
  burnOptionActive: {
    backgroundColor: Colors.glass.bgStrong,
    borderWidth: 1, borderColor: Colors.glass.borderStrong,
  },
  burnOptionText: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600' },
  inputBar: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: Colors.dark.surface,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)',
    gap: 10,
  },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  burnBtn: { position: 'relative', padding: 4 },
  burnBadge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: Colors.textPrimary, borderRadius: 8,
    paddingHorizontal: 4, paddingVertical: 1,
  },
  burnBadgeText: { color: Colors.textDark, fontSize: 8, fontWeight: '700' },
  input: {
    flex: 1, minHeight: 40, maxHeight: 120,
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    color: Colors.textPrimary, fontSize: 14,
  },
  attachBtn: { padding: 4 },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  replyInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  replyLine: {
    width: 2,
    alignSelf: 'stretch',
    backgroundColor: Colors.textPrimary,
    borderRadius: 2,
    opacity: 0.8,
  },
  replyTitle: { color: Colors.textPrimary, fontSize: 12, fontWeight: '800' },
  replyText: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  replyClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
});
