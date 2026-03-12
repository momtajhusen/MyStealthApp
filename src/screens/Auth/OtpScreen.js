import React, { useContext, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TextInput, Animated } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';
import { markLoggedIn, markRegistered } from '../../storage/AuthStorage';
import { AuthContext } from '../../context/AuthContext';

export default function OtpScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const enterStyle = useFadeSlideIn({ distance: 10, duration: 240 });
  const { setAuthState } = useContext(AuthContext);

  const purpose = route.params?.purpose ?? 'login';
  const mode = route.params?.mode ?? 'phone';
  const value = route.params?.value ?? '';

  const [code, setCode] = useState('123456');
  const canVerify = useMemo(() => code.trim().length === 6, [code]);

  const verify = async () => {
    if (!canVerify) return;
    const next = purpose === 'register'
      ? await markRegistered(value)
      : await markLoggedIn(value);

    setAuthState(next);
    navigation.reset({
      index: 0,
      routes: [{ name: next?.onboardingCompleted ? 'Dashboard' : 'Setup' }],
    });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      verify().catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, []);

  const masked = mode === 'email'
    ? value
    : value.length > 4 ? `${value.slice(0, 3)}•••${value.slice(-2)}` : value;

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <Animated.View style={[{ flex: 1 }, enterStyle]}>
        <View style={s.header}>
          <MicroTap style={s.backBtn} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Back">
            <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
          </MicroTap>
          <Text style={s.title}>OTP Verify</Text>
        </View>

        <View style={s.card}>
          <View style={s.infoRow}>
            <View style={s.iconWrap}>
              <MaterialCommunityIcons name="shield-check-outline" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.infoTitle}>{purpose === 'register' ? 'Create Account' : 'Login'}</Text>
              <Text style={s.infoSub}>Code sent to {masked}</Text>
            </View>
          </View>

          <Text style={[s.label, { marginTop: 14 }]}>Enter 6-digit code</Text>
          <View style={s.otpRow}>
            <MaterialCommunityIcons name="numeric" size={18} color={Colors.textTertiary} />
            <TextInput
              value={code}
              onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="••••••"
              placeholderTextColor={Colors.textTertiary}
              style={s.otpInput}
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              onSubmitEditing={verify}
            />
          </View>

          <MicroTap
            style={[s.primaryBtn, !canVerify && { opacity: 0.35 }]}
            pressedScale={0.985}
            onPress={verify}
            disabled={!canVerify}
            accessibilityRole="button"
            accessibilityLabel="Verify"
          >
            <MaterialCommunityIcons name="check" size={18} color={Colors.textDark} />
            <Text style={s.primaryText}>Verify</Text>
          </MicroTap>

          <MicroTap
            style={s.miniBtn}
            pressedScale={0.99}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Resend"
          >
            <Text style={s.miniText}>Resend OTP</Text>
          </MicroTap>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background, paddingHorizontal: 18 },
  orb: { position: 'absolute', width: 340, height: 340, borderRadius: 170 },
  orb1: { top: -150, left: -160, backgroundColor: Colors.orbs.teal },
  orb2: { bottom: 120, right: -170, backgroundColor: Colors.orbs.purple },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 18, paddingBottom: 14, gap: 10,
  },
  backBtn: { padding: 4 },
  title: { color: Colors.textPrimary, fontSize: 18, fontWeight: '800' },
  card: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 22,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    padding: 18,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  infoTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: '800' },
  infoSub: { marginTop: 2, color: Colors.textTertiary, fontSize: 12 },
  label: { color: Colors.textTertiary, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  otpRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  otpInput: { flex: 1, color: Colors.textPrimary, fontSize: 16, padding: 0, letterSpacing: 10 },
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
  miniBtn: { alignSelf: 'center', marginTop: 12, paddingVertical: 8, paddingHorizontal: 10 },
  miniText: { color: Colors.textTertiary, fontSize: 12, fontWeight: '700' },
});
