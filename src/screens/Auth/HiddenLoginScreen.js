// ═══════════════════════════════════════════════════
//  HiddenLoginScreen.js — Biometric / PIN Auth
//  2nd Layer: Glassmorphism dark screen
// ═══════════════════════════════════════════════════

import React, { useContext, useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet,
  Dimensions, Animated, StatusBar, Vibration,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { MicroTap } from '../../components/MicroMotion';
import { markLoggedIn } from '../../storage/AuthStorage';
import { AuthContext } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');
const DOT_SIZE = 14;

export default function HiddenLoginScreen() {
  const navigation  = useNavigation();
  const { authState, setAuthState } = useContext(AuthContext);
  const [pin, setPin]       = useState([]);
  const [mode, setMode]     = useState('pin'); // 'pin' | 'bio'
  const [error, setError]   = useState('');
  const [attempts, setAttempts] = useState(0);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const dotAnims  = useRef([...Array(6)].map(() => new Animated.Value(0.3))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);
  
  const correctPinRef = useRef(authState?.pins?.secret ?? '1947');
  useEffect(() => {
    correctPinRef.current = authState?.pins?.secret ?? '1947';
  }, [authState?.pins?.secret]);

  const animateDot = (i) => {
    Animated.sequence([
      Animated.timing(dotAnims[i], { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  const shakeDots = (cb) => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 15,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -15, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start(cb);
  };

  const handleDigit = (d) => {
    if (pin.length >= 6) return;
    Vibration.vibrate(10);
    const next = [...pin, d];
    animateDot(pin.length);
    setPin(next);
    if (next.length === 4) verifyPin(next.join('')).catch(() => {});
  };

  const handleDelete = () => {
    if (!pin.length) return;
    Vibration.vibrate(5);
    const i = pin.length - 1;
    Animated.timing(dotAnims[i], { toValue: 0.3, duration: 100, useNativeDriver: true }).start();
    setPin(p => p.slice(0, -1));
  };

  const verifyPin = async (code) => {
    if (code === correctPinRef.current) {
      Vibration.vibrate([0, 50, 80, 50]);
      const next = await markLoggedIn(null);
      setAuthState(next);
      navigation.replace(next?.onboardingCompleted ? 'Dashboard' : 'Setup');
    } else {
      const a = attempts + 1;
      setAttempts(a);
      shakeDots(() => {
        setPin([]);
        dotAnims.forEach(a => a.setValue(0.3));
        if (a >= 3) {
          setError('Too many attempts. Capturing...');
          // Trigger IntruderCapture in production
          setTimeout(() => navigation.replace('Calculator'), 2000);
        } else {
          setError(`Wrong PIN (${3 - a} tries left)`);
          setTimeout(() => setError(''), 2000);
        }
      });
      Vibration.vibrate([0, 60, 80, 60]);
    }
  };

  const PAD = [
    ['1','2','3'], ['4','5','6'],
    ['7','8','9'], ['','0','⌫'],
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Ambient orbs */}
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <Animated.View style={[s.card, {
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }]}>

        {/* Header */}
        <View style={s.header}>
          <View style={s.lockIcon}>
            <MaterialCommunityIcons name="lock" size={30} color={Colors.textPrimary} />
          </View>
          <Text style={s.title}>Enter PIN</Text>
          <Text style={s.subtitle}>Ghost • Private Messenger</Text>
        </View>

        {/* PIN Dots */}
        <Animated.View style={[s.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
          {[0,1,2,3].map(i => (
            <Animated.View
              key={i}
              style={[s.dot, {
                opacity: dotAnims[i],
                transform: [{
                  scale: dotAnims[i].interpolate({
                    inputRange: [0.3, 1], outputRange: [1, 1.3],
                  }),
                }],
                backgroundColor: pin.length > i ? Colors.textPrimary : 'transparent',
                borderColor: pin.length > i ? Colors.textPrimary : Colors.glass.borderStrong,
              }]}
            />
          ))}
        </Animated.View>

        {error ? <Text style={s.error}>{error}</Text> : <View style={{ height: 20 }} />}

        {/* Numpad */}
        <View style={s.pad}>
          {PAD.map((row, ri) => (
            <View key={ri} style={s.padRow}>
              {row.map((d, di) => {
                if (d === '') return <View key={di} style={s.padEmpty} />;
                return (
                  <MicroTap
                    key={di}
                    onPress={() => d === '⌫' ? handleDelete() : handleDigit(d)}
                    pressedScale={0.98}
                    style={[s.padBtn, d === '⌫' && s.padBtnDelete]}
                    accessibilityRole="button"
                    accessibilityLabel={d === '⌫' ? 'Delete' : `Digit ${d}`}
                  >
                    <Text style={[s.padText, d === '⌫' && s.padTextDelete]}>{d}</Text>
                  </MicroTap>
                );
              })}
            </View>
          ))}
        </View>

        {/* Biometric */}
        <MicroTap style={s.bioBtn} pressedScale={0.99} accessibilityRole="button" accessibilityLabel="Use biometrics">
          <View style={s.bioRow}>
            <MaterialCommunityIcons name="fingerprint" size={18} color={Colors.textPrimary} />
            <Text style={s.bioText}>Use Fingerprint / Face ID</Text>
          </View>
        </MicroTap>

        {/* Emergency: go back */}
        <MicroTap onPress={() => navigation.replace('Calculator')} style={s.backBtn} pressedScale={0.99} accessibilityRole="button" accessibilityLabel="Back to calculator">
          <View style={s.backRow}>
            <MaterialCommunityIcons name="chevron-left" size={18} color={Colors.textTertiary} />
            <Text style={s.backText}>Back to Calculator</Text>
          </View>
        </MicroTap>

      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb1: { top: -80,   left: -60,  backgroundColor: Colors.orbs.purple },
  orb2: { bottom: -60, right: -40, backgroundColor: Colors.orbs.teal },
  orb: {
    position: 'absolute',
    width: 260, height: 260,
    borderRadius: 130,
  },
  card: {
    width: width - 40,
    backgroundColor: Colors.glass.bg,
    borderRadius: 32,
    borderWidth: 0.5,
    borderColor: Colors.glass.borderStrong,
    padding: 32,
    alignItems: 'center',
    overflow: 'hidden',
  },
  header: { alignItems: 'center', marginBottom: 36 },
  lockIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  bioRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: {
    fontSize: 26, fontWeight: '700',
    color: Colors.textPrimary, letterSpacing: 0.4,
  },
  subtitle: {
    fontSize: 13, color: Colors.textTertiary,
    marginTop: 4, letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  dotsRow: {
    flexDirection: 'row', gap: 20, marginBottom: 10,
  },
  dot: {
    width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2,
    borderWidth: 1.5,
  },
  error: {
    color: Colors.textSecondary, fontSize: 13, textAlign: 'center',
    marginBottom: 4, height: 20,
  },
  pad: { width: '100%', gap: 12, marginTop: 10 },
  padRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  padBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  padBtnDelete: {
    backgroundColor: Colors.glass.bgStrong,
    borderColor: Colors.glass.borderStrong,
  },
  padEmpty: { width: 72 },
  padText: {
    fontSize: 26, fontWeight: '400', color: Colors.textPrimary,
  },
  padTextDelete: { fontSize: 20 },
  bioBtn: {
    marginTop: 28,
    paddingVertical: 14, paddingHorizontal: 24,
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 50, borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  bioText: { color: Colors.textPrimary, fontSize: 14 },
  backBtn: { marginTop: 16, padding: 8 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  backText: { color: Colors.textTertiary, fontSize: 12 },
});
