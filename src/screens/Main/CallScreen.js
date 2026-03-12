// ═══════════════════════════════════════════════════
//  CallScreen.js — Masked Video/Audio Call UI
//  Disguised as "System Update" screen to outsiders
// ═══════════════════════════════════════════════════

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Image,
  Dimensions, Animated, StatusBar, Vibration, PanResponder, useWindowDimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap } from '../../components/MicroMotion';
import { ensureDefaultRingtoneUri } from '../../utils/ringtone';

const { width, height } = Dimensions.get('window');
const RINGTONE_ASSET = require('../../../assets/sounds/ringtone.mp3');

// ── Disguise Mode: shows "Update Installing…" to peekers ──
const DISGUISE_MODE = true;

export default function CallScreen() {
  const navigation = useNavigation();
  const route      = useRoute();
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const contact    = route.params?.contact ?? { name: 'Alpha', avatarIcon: 'account' };
  const isVideo    = route.params?.video ?? false;

  const [callState,  setCallState]  = useState('connecting'); // connecting | active | ended
  const [muted,      setMuted]      = useState(false);
  const [speakerOn,  setSpeaker]    = useState(false);
  const [timer,      setTimer]      = useState(0);
  const [disguise,   setDisguise]   = useState(false);
  const [camPerm, requestCamPerm] = useCameraPermissions();

  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const waveAnims  = useRef([...Array(3)].map(() => new Animated.Value(0))).current;
  const timerRef = useRef(null);
  const connectRef = useRef(null);
  const ringSoundRef = useRef(null);
  const ringingFallbackOnRef = useRef(false);
  const pipSizeRef = useRef({ w: 150, h: 215 });
  const pipMarginRef = useRef(8);
  const pipInitializedRef = useRef(false);
  const pipPos = useRef(
    new Animated.ValueXY({ x: 0, y: 0 })
  ).current;
  const clampPip = (pos) => {
    const { w, h } = pipSizeRef.current;
    const m = pipMarginRef.current;
    const topInset = Math.max(insets.top, StatusBar.currentHeight ?? 0);
    const peekW = 26;
    const minX = m;
    const minY = topInset + 16;
    const maxX = Math.max(minX, winW - peekW);
    const maxY = Math.max(minY, winH - h - 170);
    return {
      x: Math.min(Math.max(pos.x, minX), maxX),
      y: Math.min(Math.max(pos.y, minY), maxY),
    };
  };
  const pipPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 2,
      onPanResponderGrant: () => {
        const v = pipPos.__getValue();
        pipPos.setOffset({ x: v.x, y: v.y });
        pipPos.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pipPos.x, dy: pipPos.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => {
        pipPos.flattenOffset();
        const v = pipPos.__getValue();
        const { w } = pipSizeRef.current;
        const topInset = Math.max(insets.top, StatusBar.currentHeight ?? 0);
        const peekW = 26;
        const minX = pipMarginRef.current;
        const maxInsideX = Math.max(minX, winW - w - pipMarginRef.current);
        const hideX = Math.max(minX, winW - peekW);
        const snapRight = v.x > (maxInsideX - 18);
        const clamped = clampPip({ x: snapRight ? hideX : v.x, y: v.y });
        Animated.spring(pipPos, {
          toValue: clamped,
          useNativeDriver: false,
          tension: 120,
          friction: 14,
        }).start();
      },
      onPanResponderTerminate: () => {
        pipPos.flattenOffset();
      },
    })
  ).current;

  useEffect(() => {
    if (!isVideo) return;
    const topInset = Math.max(insets.top, StatusBar.currentHeight ?? 0);
    const desired = clampPip({
      x: Math.max(pipMarginRef.current, winW - pipSizeRef.current.w - pipMarginRef.current),
      y: topInset + 18,
    });
    if (!pipInitializedRef.current) {
      pipPos.setValue(desired);
      pipInitializedRef.current = true;
      return;
    }
    const current = pipPos.__getValue();
    const clamped = clampPip(current);
    if (clamped.x !== current.x || clamped.y !== current.y) {
      pipPos.setValue(clamped);
    }
  }, [isVideo, winW, winH]);

  // Connect simulation
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    connectRef.current = setTimeout(() => { setCallState('active'); startTimer(); }, 6000);
    startPulse();
    startWaves();
  }, []);

  const startPulse = () => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.12, duration: 800, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1,    duration: 800, useNativeDriver: true }),
    ])).start();
  };

  const startWaves = () => {
    waveAnims.forEach((w, i) => {
      Animated.loop(Animated.sequence([
        Animated.delay(i * 400),
        Animated.timing(w, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(w, { toValue: 0, duration: 0,    useNativeDriver: true }),
      ])).start();
    });
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
  };

  const stopTimer = () => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const stopRingtone = async () => {
    try {
      ringingFallbackOnRef.current = false;
      Vibration.cancel();
      const s = ringSoundRef.current;
      ringSoundRef.current = null;
      if (!s) return;
      await s.stopAsync();
      await s.unloadAsync();
    } catch {
    }
  };

  const startRingtone = async () => {
    try {
      await stopRingtone();
      let Audio;
      try {
        ({ Audio } = require('expo-av'));
      } catch {
        ringingFallbackOnRef.current = true;
        Vibration.vibrate([0, 420, 220, 420, 300, 420], true);
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
        shouldDuckAndroid: true,
        interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
        playThroughEarpieceAndroid: false,
      });
      let source = null;
      try {
        source = RINGTONE_ASSET;
      } catch {
        source = null;
      }
      if (!source) {
        const uri = await ensureDefaultRingtoneUri();
        source = { uri };
      }
      const { sound } = await Audio.Sound.createAsync(
        source,
        { shouldPlay: true, isLooping: true, volume: 0.9 }
      );
      ringSoundRef.current = sound;
    } catch {
      ringingFallbackOnRef.current = true;
      Vibration.vibrate([0, 420, 220, 420, 300, 420], true);
    }
  };

  useEffect(() => {
    if (disguise || callState !== 'connecting') {
      stopRingtone();
      return;
    }
    startRingtone();
    return () => {
      stopRingtone();
    };
  }, [callState, disguise]);

  useEffect(() => {
    return () => {
      stopTimer();
      if (connectRef.current) clearTimeout(connectRef.current);
      connectRef.current = null;
      stopRingtone();
    };
  }, []);

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
  };

  const endCall = () => {
    setCallState('ended');
    stopTimer();
    stopRingtone();
    Vibration.vibrate(80);
    setTimeout(() => navigation.goBack(), 1200);
  };

  // ── Disguise Screen ───────────────────────────────
  if (disguise) {
    return (
      <View style={dis.root}>
        <StatusBar barStyle="dark-content" backgroundColor="#f2f2f7" />
        <MaterialCommunityIcons name="cog" size={60} color="#1c1c1e" style={dis.emoji} />
        <Text style={dis.title}>Installing Update…</Text>
        <Text style={dis.sub}>iOS 17.4.1 • Do not turn off</Text>
        <View style={dis.bar}>
          <Animated.View style={[dis.fill, { width: '72%' }]} />
        </View>
        <Text style={dis.pct}>72%</Text>
        <MicroTap style={dis.unhide} onPress={() => setDisguise(false)} pressedScale={0.99} accessibilityRole="button" accessibilityLabel="Close disguise">
          <View style={{ width: 40, height: 6, backgroundColor: '#ddd', borderRadius: 3 }} />
        </MicroTap>
      </View>
    );
  }

  return (
    <Animated.View style={[s.root, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Gradient BG */}
      <View style={s.bgGrad} />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      {/* Header: contact info */}
      <View style={s.topSafe}>
        <MicroTap style={s.disguiseBtn} onPress={() => setDisguise(true)} pressedScale={0.98} accessibilityRole="button" accessibilityLabel="Disguise">
          <View style={s.disguiseRow}>
            <MaterialCommunityIcons name="eye" size={16} color={Colors.textTertiary} />
            <Text style={s.disguiseTxt}>Disguise</Text>
          </View>
        </MicroTap>
      </View>

      {/* Avatar + waves */}
      <View style={s.center}>
        {/* Ripple waves */}
        {waveAnims.map((w, i) => (
          <Animated.View key={i} style={[s.wave, {
            opacity: w.interpolate({ inputRange:[0,0.5,1], outputRange:[0,0.3,0] }),
            transform: [{ scale: w.interpolate({ inputRange:[0,1], outputRange:[1, 2.8 + i*0.4] }) }],
          }]} />
        ))}
        {/* Avatar */}
        <Animated.View style={[s.avatarRing, { transform: [{ scale: pulseAnim }] }]}>
          <View style={s.avatar}>
            {contact.avatarUrl ? (
              <Image source={{ uri: contact.avatarUrl }} style={s.avatarImg} />
            ) : (
              <MaterialCommunityIcons name={contact.avatarIcon ?? 'account'} size={48} color={Colors.textPrimary} />
            )}
          </View>
        </Animated.View>

        <Text style={s.contactName}>{contact.name}</Text>
        <View style={s.statusRow}>
          {callState === 'connecting' ? (
            <View style={s.statusInner}>
            <MaterialCommunityIcons name="link-variant" size={14} color={Colors.textSecondary} />
              <Text style={s.statusText}>Establishing P2P tunnel…</Text>
            </View>
          ) : callState === 'active' ? (
            <View style={s.statusInner}>
              <MaterialCommunityIcons name="lock" size={14} color={Colors.textSecondary} />
              <Text style={s.statusText}>{fmtTime(timer)} · E2E Encrypted</Text>
            </View>
          ) : (
            <Text style={[s.statusText, { color: Colors.textSecondary }]}>Call ended</Text>
          )}
        </View>

        {isVideo && callState === 'active' && null}
      </View>

      {isVideo && (
        <Animated.View
          style={[s.pipWrap, { transform: pipPos.getTranslateTransform() }]}
          {...pipPanResponder.panHandlers}
        >
          {camPerm?.granted ? (
            <CameraView
              style={s.pipCam}
              facing="front"
            />
          ) : (
            <MicroTap
              style={s.pipBlocked}
              pressedScale={0.98}
              onPress={() => requestCamPerm?.().catch(() => {})}
              accessibilityRole="button"
              accessibilityLabel="Enable camera"
            >
              <MaterialCommunityIcons name="camera-off" size={18} color={Colors.textTertiary} />
              <Text style={s.pipText}>Enable Camera</Text>
            </MicroTap>
          )}
        </Animated.View>
      )}

      {/* Controls */}
      <View style={s.controls}>
        {/* Row 1 */}
        <View style={s.controlRow}>
          <CallControl
            iconName={muted ? 'microphone-off' : 'microphone'}
            label={muted ? 'Unmute' : 'Mute'}
            active={muted}
            onPress={() => setMuted(v => !v)}
          />
          <CallControl
            iconName={speakerOn ? 'volume-high' : 'volume-medium'}
            label="Speaker"
            active={speakerOn}
            onPress={() => setSpeaker(v => !v)}
          />
          <CallControl iconName="message-text-outline" label="Message" onPress={() => navigation.goBack()} />
          {isVideo
            ? <CallControl iconName="camera" label="Camera" />
            : <CallControl iconName="video" label="Video" />
          }
        </View>

        {/* End Call */}
        <MicroTap style={s.endBtn} onPress={endCall} pressedScale={0.97} accessibilityRole="button" accessibilityLabel="End call">
          <MaterialCommunityIcons name="phone-hangup" size={28} color={Colors.textDark} />
        </MicroTap>
      </View>
    </Animated.View>
  );
}

function CallControl({ iconName, label, active, onPress }) {
  return (
    <MicroTap
      style={[s.ctrl, active && s.ctrlActive]}
      onPress={onPress}
      pressedScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons
        name={iconName}
        size={30}
        color={active ? Colors.textPrimary : Colors.textPrimary}
      />
    </MicroTap>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: Colors.dark.background,
    alignItems: 'center',
  },
  bgGrad: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.dark.background,
  },
  orb: { position: 'absolute', borderRadius: 999 },
  orb1: {
    width: 320, height: 320, top: -80, left: -80,
    backgroundColor: Colors.orbs.purple,
  },
  orb2: {
    width: 250, height: 250, bottom: 100, right: -80,
    backgroundColor: Colors.orbs.teal,
  },
  topSafe: {
    width: '100%', paddingTop: 58, paddingHorizontal: 24,
    alignItems: 'flex-end',
  },
  disguiseBtn: {
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  disguiseTxt: { color: Colors.textTertiary, fontSize: 12 },
  disguiseRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wave: {
    position: 'absolute',
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 1, borderColor: Colors.glass.borderStrong,
  },
  avatarRing: {
    width: 130, height: 130, borderRadius: 65,
    backgroundColor: Colors.glass.bgStrong,
    borderWidth: 1.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.glass.bgStrong,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  contactName: {
    fontSize: 30, fontWeight: '700', color: Colors.textPrimary,
    letterSpacing: 0.5, marginBottom: 10, textAlign: 'center',
  },
  statusRow: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  statusText: { color: Colors.textSecondary, fontSize: 13 },
  statusInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pipWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 150,
    height: 215,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    zIndex: 50,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 12,
  },
  pipCam: { width: '100%', height: '100%' },
  pipBlocked: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pipText: { color: Colors.textTertiary, fontSize: 11, fontWeight: '600' },
  controls: {
    width: '100%', paddingHorizontal: 30, paddingBottom: 50, gap: 24,
    alignItems: 'center',
  },
  controlRow: { flexDirection: 'row', gap: 18, justifyContent: 'center' },
  ctrl: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.glass.bgMedium,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  ctrlActive: {
    backgroundColor: Colors.glass.bgStrong,
    borderColor: Colors.glass.borderStrong,
  },
  endBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 8 }, shadowRadius: 20, elevation: 10,
  },
});

// ── Disguise Styles ───────────────────────────────
const dis = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: '#f2f2f7',
    alignItems: 'center', justifyContent: 'center', padding: 40,
  },
  emoji: { fontSize: 60, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#1c1c1e', marginBottom: 8 },
  sub:   { fontSize: 15, color: '#6c6c70', marginBottom: 30 },
  bar: {
    width: '100%', height: 8, backgroundColor: '#ddd',
    borderRadius: 4, overflow: 'hidden', marginBottom: 10,
  },
  fill: { height: '100%', backgroundColor: '#007AFF', borderRadius: 4 },
  pct:  { color: '#6c6c70', fontSize: 13 },
  unhide: {
    position: 'absolute', bottom: 40,
    alignSelf: 'center', padding: 16,
  },
});
