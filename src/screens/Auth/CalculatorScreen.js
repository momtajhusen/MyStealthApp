// ═══════════════════════════════════════════════════
//  CalculatorScreen.js — Masking Front Layer
//  Deliberately plain iOS Calculator clone.
//  Secret: Type hidden code then press "=" to unlock.
// ═══════════════════════════════════════════════════

import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StatusBar,
  StyleSheet, Dimensions, Vibration, Animated, Modal, FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';
import { readAuthState } from '../../storage/AuthStorage';

const GAP = 12;

// ── Button Layout ─────────────────────────────────
const BUTTONS = [
  ['AC', '+/-', '%',  '÷'],
  ['7',  '8',   '9',  '×'],
  ['4',  '5',   '6',  '−'],
  ['1',  '2',   '3',  '+'],
  ['0',  '.',  '='],
];

export default function CalculatorScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const enterStyle = useFadeSlideIn({ distance: 8, duration: 220 });
  const [display, setDisplay]   = useState('0');
  const [equation, setEquation] = useState('');
  const [prev, setPrev]         = useState(null);
  const [op, setOp]             = useState(null);
  const [fresh, setFresh]       = useState(true);
  const [secretBuf, setSecretBuf] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const secretRef = useRef('1947');

  useEffect(() => {
    let mounted = true;
    readAuthState()
      .then((s) => {
        const next = s?.pins?.secret ?? '1947';
        if (!mounted) return;
        secretRef.current = next;
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const btnSize = useMemo(() => {
    const { width, height } = Dimensions.get('window');
    const maxFromWidth = (width - (GAP * 5)) / 4;
    const availableH = height - insets.top - insets.bottom - 200;
    const maxFromHeight = (availableH - (GAP * 4)) / 5;
    return Math.max(64, Math.min(maxFromWidth, maxFromHeight, 92));
  }, [insets.bottom, insets.top]);

  const historySheetHeight = useMemo(() => {
    const { height } = Dimensions.get('window');
    return Math.max(320, Math.min(height * 0.58, height - insets.top - 80));
  }, [insets.top]);

  // ── Shake on wrong code ───────────────────────
  const shakeDisplay = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const appendHistory = (expr, result) => {
    const item = { id: String(Date.now()), expr, result };
    setHistory((h) => [item, ...h].slice(0, 30));
  };

  const backspace = () => {
    if (fresh) return;
    setDisplay((d) => {
      if (d.length <= 1) {
        setFresh(true);
        return '0';
      }
      return d.slice(0, -1);
    });
  };

  // ── Core calculator logic ─────────────────────
  const handlePress = useCallback((val) => {
    Vibration.vibrate(8);

    if (val === 'AC') {
      setDisplay('0'); setEquation(''); setPrev(null);
      setOp(null); setFresh(true); setSecretBuf('');
      return;
    }

    // Track digit sequence for secret code
    if (/\d/.test(val)) {
      const next = secretBuf + val;
      setSecretBuf(next);
      // Slide to unlock if code matches (after pressing =)
    }

    if (val === '=') {
      // ── Secret Code Check ──────────────────────
      if (secretBuf === secretRef.current) {
        Vibration.vibrate([0, 30, 50, 30]);
        navigation.replace('HiddenLogin');
        setSecretBuf('');
        return;
      }
      setSecretBuf('');
      // Normal = logic
      if (prev !== null && op) {
        const a = parseFloat(prev), b = parseFloat(display);
        let result;
        switch (op) {
          case '÷': result = b !== 0 ? a / b : 'Error'; break;
          case '×': result = a * b;  break;
          case '−': result = a - b;  break;
          case '+': result = a + b;  break;
          default:  result = b;
        }
        if (result === 'Error' || Number.isNaN(result)) {
          setDisplay('Error');
          setEquation('');
          setPrev(null);
          setOp(null);
          setFresh(true);
          shakeDisplay();
          return;
        }

        const str = String(parseFloat(result.toFixed(10)));
        appendHistory(`${prev} ${op} ${display}`, str);
        setDisplay(str); setEquation(''); setPrev(null);
        setOp(null); setFresh(true);
      }
      return;
    }

    if (['+', '−', '×', '÷'].includes(val)) {
      if (display === 'Error') {
        setDisplay('0');
        setFresh(true);
        setEquation('');
        setPrev(null);
        setOp(null);
        return;
      }
      setPrev(display); setOp(val);
      setEquation(`${display} ${val}`); setFresh(true);
      return;
    }

    if (val === '+/-') {
      setDisplay(d => String(-parseFloat(d))); return;
    }
    if (val === '%') {
      setDisplay(d => String(parseFloat(d) / 100)); return;
    }
    if (val === '.') {
      if (!display.includes('.')) setDisplay(d => d + '.');
      return;
    }

    // Digit
    if (fresh) { setDisplay(val); setFresh(false); }
    else {
      setDisplay(d => d.length < 9 ? (d === '0' ? val : d + val) : d);
    }
  }, [appendHistory, display, fresh, navigation, op, prev, secretBuf, shakeDisplay]);

  const getColor = (val) => {
    if (['+', '−', '×', '÷', '='].includes(val)) return Colors.textPrimary;
    if (['AC', '+/-', '%'].includes(val)) return 'rgba(255,255,255,0.65)';
    return 'rgba(255,255,255,0.14)';
  };

  const getTextColor = (val) => {
    if (['+', '−', '×', '÷', '='].includes(val)) return Colors.textDark;
    if (['AC', '+/-', '%'].includes(val)) return Colors.textDark;
    return Colors.textPrimary;
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <Animated.View style={[{ flex: 1 }, enterStyle]}>
      <View style={s.topRow}>
        <MicroTap style={s.topIconBtn} onPress={() => setHistoryOpen(true)} accessibilityRole="button" accessibilityLabel="History">
          <MaterialCommunityIcons name="history" size={24} color={Colors.textPrimary} />
        </MicroTap>
        <MicroTap style={s.topIconBtn} onPress={backspace} accessibilityRole="button" accessibilityLabel="Backspace">
          <MaterialCommunityIcons name="backspace-outline" size={24} color={Colors.textPrimary} />
        </MicroTap>
      </View>

      <View style={s.displayArea}>
        <Text style={s.equation} numberOfLines={1}>{equation}</Text>
        <Animated.Text
          style={[s.display, { transform: [{ translateX: shakeAnim }] },
            display.length > 7 && { fontSize: 52 },
            display.length > 10 && { fontSize: 38 },
          ]}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {display}
        </Animated.Text>
      </View>

      {/* Buttons */}
      <View style={[s.grid, { paddingBottom: Math.max(16, insets.bottom) }]}>
        {BUTTONS.map((row, ri) => (
          <View key={ri} style={s.row}>
            {row.map((btn, bi) => {
              const isZero = btn === '0' && bi === 0;
              return (
                <MicroTap
                  key={bi}
                  onPress={() => handlePress(btn)}
                  pressedScale={0.985}
                  style={[
                    s.button,
                    { backgroundColor: getColor(btn) },
                    isZero && s.buttonWide,
                    { height: btnSize, width: isZero ? (btnSize * 2 + GAP) : btnSize, borderRadius: btnSize / 2 },
                  ]}
                >
                  <Text style={[s.buttonText, { color: getTextColor(btn) }]}>
                    {btn}
                  </Text>
                </MicroTap>
              );
            })}
          </View>
        ))}
      </View>
      <Modal visible={historyOpen} transparent animationType="fade" onRequestClose={() => setHistoryOpen(false)}>
        <View style={s.historyOverlay}>
          <TouchableOpacity style={s.historyBackdrop} activeOpacity={1} onPress={() => setHistoryOpen(false)} />
          <View style={[s.historySheet, { height: historySheetHeight, paddingBottom: Math.max(16, insets.bottom) }]}>
            <View style={s.historyHeader}>
              <Text style={s.historyTitle}>History</Text>
              <View style={s.historyActions}>
                <MicroTap
                  style={[s.historyBtn, history.length === 0 && { opacity: 0.35 }]}
                  onPress={() => setHistory([])}
                  disabled={history.length === 0}
                  accessibilityRole="button"
                  accessibilityLabel="Clear history"
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.textPrimary} />
                </MicroTap>
                <MicroTap style={s.historyBtn} onPress={() => setHistoryOpen(false)} accessibilityRole="button" accessibilityLabel="Close history">
                  <MaterialCommunityIcons name="close" size={18} color={Colors.textPrimary} />
                </MicroTap>
              </View>
            </View>
            <FlatList
              data={history}
              keyExtractor={(i) => i.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.historyList}
              ListEmptyComponent={
                <View style={s.historyEmpty}>
                  <Text style={s.historyEmptyText}>No calculations yet</Text>
                </View>
              }
              renderItem={({ item }) => (
                <MicroTap
                  style={s.historyRow}
                  pressedScale={0.99}
                  onPress={() => {
                    setDisplay(item.result);
                    setFresh(true);
                    setEquation('');
                    setPrev(null);
                    setOp(null);
                    setHistoryOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="History item"
                >
                  <Text style={s.historyExpr} numberOfLines={1}>{item.expr}</Text>
                  <Text style={s.historyResult} numberOfLines={1}>{item.result}</Text>
                </MicroTap>
              )}
            />
          </View>
        </View>
      </Modal>
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 4,
  },
  topIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayArea: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 14,
  },
  equation: {
    fontSize: 22,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginBottom: 4,
    fontWeight: '300',
  },
  display: {
    fontSize: 80,
    color: Colors.textPrimary,
    textAlign: 'right',
    fontWeight: '200',
    letterSpacing: -2,
  },
  grid: {
    paddingHorizontal: GAP,
    gap: GAP,
  },
  row: {
    flexDirection: 'row',
    gap: GAP,
    justifyContent: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWide: {
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 30,
    fontWeight: '400',
  },
  historyOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  historyBackdrop: { flex: 1 },
  historySheet: {
    backgroundColor: 'rgba(0,0,0,0.92)',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  historyTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '800' },
  historyActions: { flexDirection: 'row', gap: 8 },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyList: { paddingBottom: 10, gap: 8, flexGrow: 1 },
  historyRow: {
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  historyExpr: { color: Colors.textTertiary, fontSize: 12 },
  historyResult: { color: Colors.textPrimary, fontSize: 18, fontWeight: '700' },
  historyEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  historyEmptyText: { color: Colors.textTertiary, fontSize: 13 },
});
