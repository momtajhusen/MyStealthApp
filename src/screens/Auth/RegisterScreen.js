import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TextInput, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const enterStyle = useFadeSlideIn({ distance: 10, duration: 240 });
  const [mode, setMode] = useState('phone');
  const [value, setValue] = useState('');

  const canSend = useMemo(() => {
    const v = value.trim();
    if (mode === 'phone') return v.length >= 8;
    return v.includes('@') && v.includes('.');
  }, [mode, value]);

  const sendOtp = () => {
    if (!canSend) return;
    navigation.navigate('Otp', { purpose: 'register', mode, value: value.trim() });
  };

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
          <Text style={s.title}>Register</Text>
        </View>

        <View style={s.card}>
          <Text style={s.label}>Choose Method</Text>
          <View style={s.toggleRow}>
            <MicroTap
              style={[s.toggleBtn, mode === 'phone' && s.toggleBtnActive]}
              pressedScale={0.99}
              onPress={() => setMode('phone')}
              accessibilityRole="button"
              accessibilityLabel="Phone"
            >
              <MaterialCommunityIcons name="phone" size={16} color={Colors.textPrimary} />
              <Text style={[s.toggleText, mode === 'phone' && s.toggleTextActive]}>Phone</Text>
            </MicroTap>
            <MicroTap
              style={[s.toggleBtn, mode === 'email' && s.toggleBtnActive]}
              pressedScale={0.99}
              onPress={() => setMode('email')}
              accessibilityRole="button"
              accessibilityLabel="Email"
            >
              <MaterialCommunityIcons name="email-outline" size={16} color={Colors.textPrimary} />
              <Text style={[s.toggleText, mode === 'email' && s.toggleTextActive]}>Email</Text>
            </MicroTap>
          </View>

          <Text style={[s.label, { marginTop: 14 }]}>{mode === 'phone' ? 'Mobile Number' : 'Email Address'}</Text>
          <View style={s.inputRow}>
            <MaterialCommunityIcons name={mode === 'phone' ? 'phone' : 'at'} size={18} color={Colors.textTertiary} />
            <TextInput
              value={value}
              onChangeText={setValue}
              placeholder={mode === 'phone' ? 'e.g. +91 98765 43210' : 'e.g. you@email.com'}
              placeholderTextColor={Colors.textTertiary}
              style={s.input}
              keyboardType={mode === 'phone' ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={sendOtp}
            />
          </View>

          <MicroTap
            style={[s.primaryBtn, !canSend && { opacity: 0.35 }]}
            pressedScale={0.985}
            onPress={sendOtp}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Send OTP"
          >
            <MaterialCommunityIcons name="message-badge-outline" size={18} color={Colors.textDark} />
            <Text style={s.primaryText}>Send OTP</Text>
          </MicroTap>

          <MicroTap
            style={s.miniBtn}
            pressedScale={0.99}
            onPress={() => navigation.replace('Login')}
            accessibilityRole="button"
            accessibilityLabel="Go to login"
          >
            <Text style={s.miniText}>Already have account? Login</Text>
          </MicroTap>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background, paddingHorizontal: 18 },
  orb: { position: 'absolute', width: 340, height: 340, borderRadius: 170 },
  orb1: { top: -150, right: -150, backgroundColor: Colors.orbs.teal },
  orb2: { bottom: 120, left: -170, backgroundColor: Colors.orbs.purple },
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
  label: { color: Colors.textTertiary, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  toggleRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  toggleBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  toggleBtnActive: { backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong },
  toggleText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '700' },
  toggleTextActive: { color: Colors.textPrimary },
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
    paddingVertical: 10,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 14, padding: 0 },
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
