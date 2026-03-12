import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ActivityIndicator, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';
import { AuthContext } from '../../context/AuthContext';

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const enterStyle = useFadeSlideIn({ distance: 10, duration: 240 });
  const { authState } = useContext(AuthContext);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 240);
    return () => clearTimeout(t);
  }, []);

  const subtitle = authState?.registered
    ? 'Login karke continue karein'
    : 'New account banayein aur continue karein';

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <Animated.View style={[{ flex: 1 }, enterStyle]}>
        <View style={s.header}>
          <View style={s.logoWrap}>
            <MaterialCommunityIcons name="shield-lock" size={28} color={Colors.textPrimary} />
          </View>
          <Text style={s.title}>GUP-SHUP</Text>
          <Text style={s.sub}>{subtitle}</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Secure Access</Text>
          <Text style={s.cardSub}>Phone ya Email se OTP verify hoga</Text>

          {!ready ? (
            <View style={s.loadingRow}>
              <ActivityIndicator color={Colors.textPrimary} />
              <Text style={s.loadingText}>Preparing…</Text>
            </View>
          ) : (
            <View style={s.actions}>
              <MicroTap
                style={s.primaryBtn}
                pressedScale={0.985}
                onPress={() => navigation.navigate('Register')}
                accessibilityRole="button"
                accessibilityLabel="Register"
              >
                <MaterialCommunityIcons name="account-plus" size={18} color={Colors.textDark} />
                <Text style={s.primaryText}>Register</Text>
              </MicroTap>

              <MicroTap
                style={s.secondaryBtn}
                pressedScale={0.99}
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
                accessibilityLabel="Login"
              >
                <MaterialCommunityIcons name="login" size={18} color={Colors.textPrimary} />
                <Text style={s.secondaryText}>Login</Text>
              </MicroTap>

              <MicroTap
                style={s.miniBtn}
                pressedScale={0.99}
                onPress={() => navigation.navigate('Calculator')}
                accessibilityRole="button"
                accessibilityLabel="Open calculator"
              >
                <Text style={s.miniText}>Open Calculator</Text>
              </MicroTap>
            </View>
          )}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background, paddingHorizontal: 18 },
  orb: { position: 'absolute', width: 340, height: 340, borderRadius: 170 },
  orb1: { top: -140, left: -140, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 120, right: -160, backgroundColor: Colors.orbs.teal },
  header: { paddingTop: 28, paddingBottom: 18 },
  logoWrap: {
    width: 54, height: 54, borderRadius: 18,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
  },
  title: { color: Colors.textPrimary, fontSize: 30, fontWeight: '900', letterSpacing: 6 },
  sub: { marginTop: 10, color: Colors.textSecondary, fontSize: 13 },
  card: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 22,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    padding: 18,
  },
  cardTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '800' },
  cardSub: { marginTop: 6, color: Colors.textTertiary, fontSize: 12, lineHeight: 16 },
  loadingRow: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  loadingText: { color: Colors.textSecondary, fontSize: 13 },
  actions: { marginTop: 16, gap: 10 },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  primaryText: { color: Colors.textDark, fontSize: 14, fontWeight: '800' },
  secondaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  secondaryText: { color: Colors.textPrimary, fontSize: 14, fontWeight: '800' },
  miniBtn: { alignSelf: 'center', marginTop: 6, paddingVertical: 8, paddingHorizontal: 10 },
  miniText: { color: Colors.textTertiary, fontSize: 12, fontWeight: '700' },
});
