import React, { useContext, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TextInput, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';
import { updateAuthState } from '../../storage/AuthStorage';
import { AuthContext } from '../../context/AuthContext';

const AVATAR_CHOICES = [
  'account',
  'ghost',
  'shield-lock',
  'lock',
  'incognito',
  'star-four-points',
];

const DISGUISE_CHOICES = [
  { id: 'calc', name: 'Calculator', icon: 'calculator-variant' },
  { id: 'notes', name: 'Notes', icon: 'note-text-outline' },
  { id: 'weather', name: 'Weather', icon: 'weather-partly-cloudy' },
];

const RECENTS_MASK = [
  { id: 'white', label: 'White' },
  { id: 'black', label: 'Black' },
  { id: 'blur', label: 'Blur' },
];

const NOTIF_MODES = [
  { id: 'system', label: 'System' },
  { id: 'social', label: 'Social' },
  { id: 'blank', label: 'Blank' },
  { id: 'custom', label: 'Custom' },
];

export default function SetupScreen() {
  const navigation = useNavigation();
  const enterStyle = useFadeSlideIn({ distance: 10, duration: 240 });
  const { authState, setAuthState } = useContext(AuthContext);
  const scrollRef = useRef(null);

  const [name, setName] = useState(authState?.profile?.name ?? '');
  const [avatarIcon, setAvatarIcon] = useState(authState?.profile?.avatarIcon ?? 'account');
  const [avatarUrl, setAvatarUrl] = useState(authState?.profile?.avatarUrl ?? '');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [disguiseId, setDisguiseId] = useState(() => {
    const n = authState?.disguise?.appName ?? 'Calculator';
    const found = DISGUISE_CHOICES.find((d) => d.name === n);
    return found?.id ?? 'calc';
  });
  const [recentsMask, setRecentsMask] = useState(authState?.disguise?.recentsMask ?? 'white');
  const [notifMode, setNotifMode] = useState(authState?.disguise?.notificationMode ?? 'system');

  const canSave = useMemo(() => {
    const n = name.trim();
    const a = avatarIcon?.trim?.() ?? '';
    const p1 = pin.trim();
    const p2 = pin2.trim();
    return n.length >= 2 && a.length > 0 && p1.length === 4 && p2.length === 4 && p1 === p2;
  }, [name, avatarIcon, pin, pin2]);

  const save = async ({ allowDefaults } = {}) => {
    const n = name.trim();
    if (!allowDefaults && !canSave) return;
    const finalPin = pin.trim().length === 4 && pin2.trim().length === 4 && pin.trim() === pin2.trim()
      ? pin.trim()
      : (authState?.pins?.secret ?? '1947');

    const next = await updateAuthState({
      profile: {
        ...(authState?.profile ?? {}),
        name: n.length >= 2 ? n : (authState?.profile?.name ?? ''),
        avatarIcon,
        avatarUrl: avatarUrl.trim(),
      },
      pins: {
        ...(authState?.pins ?? {}),
        secret: finalPin,
      },
      disguise: {
        ...(authState?.disguise ?? {}),
        appName: DISGUISE_CHOICES.find((d) => d.id === disguiseId)?.name ?? 'Calculator',
        appIcon: DISGUISE_CHOICES.find((d) => d.id === disguiseId)?.icon ?? 'calculator-variant',
        recentsMask,
        notificationMode: notifMode,
      },
      onboardingCompleted: true,
    });

    setAuthState(next);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Dashboard' }],
    });
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View pointerEvents="none" style={[s.orb, s.orb1]} />
      <View pointerEvents="none" style={[s.orb, s.orb2]} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 18}
      >
        <Animated.ScrollView
          ref={scrollRef}
          style={[{ flex: 1 }, enterStyle]}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.header}>
            <View style={s.badge}>
              <MaterialCommunityIcons name="cog-outline" size={20} color={Colors.textPrimary} />
            </View>
            <Text style={s.title}>First Time Setup</Text>
            <Text style={s.sub}>Name, avatar aur secret PIN set karein</Text>
          </View>

          <View style={s.card}>
            <Text style={s.label}>Display Name</Text>
            <View style={s.inputRow}>
              <MaterialCommunityIcons name="account" size={18} color={Colors.textTertiary} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Alpha"
                placeholderTextColor={Colors.textTertiary}
                style={s.input}
                autoCapitalize="words"
                returnKeyType="next"
                onFocus={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
              />
            </View>

            <Text style={[s.label, { marginTop: 14 }]}>Avatar</Text>
            <View style={s.avatarRow}>
              {AVATAR_CHOICES.map((ic) => (
                <MicroTap
                  key={ic}
                  style={[s.avatarBtn, ic === avatarIcon && s.avatarBtnActive]}
                  pressedScale={0.98}
                  onPress={() => setAvatarIcon(ic)}
                  accessibilityRole="button"
                  accessibilityLabel="Select avatar"
                >
                  <MaterialCommunityIcons name={ic} size={22} color={Colors.textPrimary} />
                </MicroTap>
              ))}
            </View>

            <Text style={[s.label, { marginTop: 12 }]}>Avatar Image URL (optional)</Text>
            <View style={s.inputRow}>
              <MaterialCommunityIcons name="image-outline" size={18} color={Colors.textTertiary} />
              <TextInput
                value={avatarUrl}
                onChangeText={setAvatarUrl}
                placeholder="https://..."
                placeholderTextColor={Colors.textTertiary}
                style={s.input}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onFocus={() => scrollRef.current?.scrollTo({ y: 160, animated: true })}
              />
            </View>

            <Text style={[s.label, { marginTop: 14 }]}>Secret PIN (4 digits)</Text>
            <View style={s.inputRow}>
              <MaterialCommunityIcons name="lock" size={18} color={Colors.textTertiary} />
              <TextInput
                value={pin}
                onChangeText={(t) => setPin(t.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder="••••"
                placeholderTextColor={Colors.textTertiary}
                style={s.input}
                keyboardType="number-pad"
                maxLength={4}
                returnKeyType="next"
                onFocus={() => scrollRef.current?.scrollTo({ y: 260, animated: true })}
              />
            </View>

            <Text style={[s.label, { marginTop: 10 }]}>Confirm PIN</Text>
            <View style={s.inputRow}>
              <MaterialCommunityIcons name="lock-check" size={18} color={Colors.textTertiary} />
              <TextInput
                value={pin2}
                onChangeText={(t) => setPin2(t.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder="••••"
                placeholderTextColor={Colors.textTertiary}
                style={s.input}
                keyboardType="number-pad"
                maxLength={4}
                returnKeyType="done"
                onSubmitEditing={() => save({ allowDefaults: false })}
                onFocus={() => scrollRef.current?.scrollTo({ y: 320, animated: true })}
              />
            </View>

            <Text style={[s.label, { marginTop: 14 }]}>App Disguise</Text>
            <View style={s.choiceRow}>
              {DISGUISE_CHOICES.map((d) => (
                <MicroTap
                  key={d.id}
                  style={[s.choiceBtn, d.id === disguiseId && s.choiceBtnActive]}
                  pressedScale={0.99}
                  onPress={() => setDisguiseId(d.id)}
                  accessibilityRole="button"
                  accessibilityLabel="Select disguise"
                >
                  <MaterialCommunityIcons name={d.icon} size={18} color={Colors.textPrimary} />
                  <Text style={[s.choiceText, d.id === disguiseId && s.choiceTextActive]}>{d.name}</Text>
                </MicroTap>
              ))}
            </View>

            <Text style={[s.label, { marginTop: 12 }]}>Recents Screen</Text>
            <View style={s.choiceRow}>
              {RECENTS_MASK.map((m) => (
                <MicroTap
                  key={m.id}
                  style={[s.choiceBtn, m.id === recentsMask && s.choiceBtnActive]}
                  pressedScale={0.99}
                  onPress={() => setRecentsMask(m.id)}
                  accessibilityRole="button"
                  accessibilityLabel="Select recents mask"
                >
                  <Text style={[s.choiceText, m.id === recentsMask && s.choiceTextActive]}>{m.label}</Text>
                </MicroTap>
              ))}
            </View>

            <Text style={[s.label, { marginTop: 12 }]}>Notification Mask</Text>
            <View style={s.choiceRow}>
              {NOTIF_MODES.map((m) => (
                <MicroTap
                  key={m.id}
                  style={[s.choiceBtn, m.id === notifMode && s.choiceBtnActive]}
                  pressedScale={0.99}
                  onPress={() => setNotifMode(m.id)}
                  accessibilityRole="button"
                  accessibilityLabel="Select notification mask"
                >
                  <Text style={[s.choiceText, m.id === notifMode && s.choiceTextActive]}>{m.label}</Text>
                </MicroTap>
              ))}
            </View>

            <MicroTap
              style={[s.primaryBtn, !canSave && { opacity: 0.35 }]}
              pressedScale={0.985}
              onPress={() => save({ allowDefaults: false })}
              disabled={!canSave}
              accessibilityRole="button"
              accessibilityLabel="Finish setup"
            >
              <MaterialCommunityIcons name="check" size={18} color={Colors.textDark} />
              <Text style={s.primaryText}>Finish</Text>
            </MicroTap>

            <MicroTap
              style={s.skipBtn}
              pressedScale={0.99}
              onPress={() => save({ allowDefaults: true })}
              accessibilityRole="button"
              accessibilityLabel="Skip"
            >
              <Text style={s.skipText}>Skip (use default PIN)</Text>
            </MicroTap>
          </View>
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background, paddingHorizontal: 18 },
  scrollContent: { paddingBottom: 180 },
  orb: { position: 'absolute', width: 360, height: 360, borderRadius: 180 },
  orb1: { top: -170, left: -170, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 120, right: -190, backgroundColor: Colors.orbs.teal },
  header: { paddingTop: 26, paddingBottom: 18 },
  badge: {
    width: 50, height: 50, borderRadius: 18,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  title: { color: Colors.textPrimary, fontSize: 20, fontWeight: '900' },
  sub: { marginTop: 8, color: Colors.textSecondary, fontSize: 13 },
  card: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 22,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    padding: 18,
  },
  label: { color: Colors.textTertiary, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  inputRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 16, padding: 0 },
  avatarRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  avatarBtn: {
    width: 50, height: 50, borderRadius: 16,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarBtnActive: { backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  choiceBtn: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  choiceBtnActive: { backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong },
  choiceText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '700' },
  choiceTextActive: { color: Colors.textPrimary },
  primaryBtn: {
    marginTop: 16,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  primaryText: { color: Colors.textDark, fontSize: 14, fontWeight: '800' },
  skipBtn: { alignSelf: 'center', marginTop: 12, paddingVertical: 8, paddingHorizontal: 10 },
  skipText: { color: Colors.textTertiary, fontSize: 12, fontWeight: '700' },
});
