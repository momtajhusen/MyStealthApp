// ═══════════════════════════════════════════════════
//  SecuritySettings.js — PIN, Panic PIN, Biometric
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Switch, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

export default function SecuritySettings() {
  const navigation = useNavigation();
  const [bioEnabled,   setBio]      = useState(true);
  const [fakeData,     setFakeData] = useState(false);
  const [autoWipe,     setWipe]     = useState(false);
  const [autoLock,     setLock]     = useState(true);
  const [autoLockSecs, setLockSecs] = useState(30);

  const LOCK_TIMES = [10, 30, 60, 120, 300];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.title}>Security Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* PIN Section */}
        <Text style={s.sectionLabel}>ACCESS PIN</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.row}>
            <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
              <MaterialCommunityIcons name="key" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>Change Secret Code</Text>
              <Text style={s.rowSub}>Current: ••••</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={s.divider} />
          <View style={s.row}>
            <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
              <MaterialCommunityIcons name="fingerprint" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>Biometric Unlock</Text>
              <Text style={s.rowSub}>Face ID / Fingerprint</Text>
            </View>
            <Switch
              value={bioEnabled} onValueChange={setBio}
              trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.25)' }}
              thumbColor={bioEnabled ? Colors.textPrimary : Colors.textTertiary}
            />
          </View>
        </View>

        {/* Panic PIN */}
        <Text style={[s.sectionLabel, { marginTop: 20 }]}>PANIC PIN (DECOY)</Text>
        <View style={s.panicCard}>
          <View style={s.panicIcon}>
            <MaterialCommunityIcons name="alert-octagon" size={30} color={Colors.textPrimary} />
          </View>
          <Text style={s.panicTitle}>Panic / Duress PIN</Text>
          <Text style={s.panicDesc}>
            A separate PIN that, when entered, shows a fake empty app to anyone forcing you to unlock. All real data stays hidden.
          </Text>
          <TouchableOpacity style={s.setPanicBtn}>
            <View style={s.setPanicRow}>
              <Text style={s.setPanicText}>Set Panic PIN</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.textTertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Fake Data Mode */}
        <Text style={[s.sectionLabel, { marginTop: 20 }]}>DECOY MODE</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
              <MaterialCommunityIcons name="auto-fix" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>Show Fake Chats</Text>
              <Text style={s.rowSub}>Panic PIN shows decoy conversations</Text>
            </View>
            <Switch
              value={fakeData} onValueChange={setFakeData}
              trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.25)' }}
              thumbColor={fakeData ? Colors.textPrimary : Colors.textTertiary}
            />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
              <MaterialCommunityIcons name="bomb" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>Auto-Wipe After 5 Fails</Text>
              <Text style={s.rowSub}>Permanently delete all data</Text>
            </View>
            <Switch
              value={autoWipe} onValueChange={setWipe}
              trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.25)' }}
              thumbColor={autoWipe ? Colors.textPrimary : Colors.textTertiary}
            />
          </View>
        </View>

        {/* Auto Lock */}
        <Text style={[s.sectionLabel, { marginTop: 20 }]}>AUTO LOCK</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
              <MaterialCommunityIcons name="timer-outline" size={18} color={Colors.textPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>Auto Lock</Text>
              <Text style={s.rowSub}>Lock after inactivity</Text>
            </View>
            <Switch
              value={autoLock} onValueChange={setLock}
              trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.25)' }}
              thumbColor={autoLock ? Colors.textPrimary : Colors.textTertiary}
            />
          </View>
          {autoLock && (
            <View style={s.lockTimeRow}>
              <Text style={s.lockTimeLabel}>Lock after:</Text>
              <View style={s.lockTimes}>
                {LOCK_TIMES.map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[s.lockTimeBtn, autoLockSecs === t && s.lockTimeBtnActive]}
                    onPress={() => setLockSecs(t)}
                  >
                    <Text style={[s.lockTimeText, autoLockSecs === t && { color: Colors.textPrimary }]}>
                      {t < 60 ? `${t}s` : `${t/60}m`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Encryption Status */}
        <View style={s.encryptionCard}>
          <MaterialCommunityIcons name="shield-check-outline" size={24} color={Colors.textPrimary} />
          <View style={{ flex: 1 }}>
            <Text style={s.encryptTitle}>AES-256-GCM Active</Text>
            <Text style={s.encryptSub}>SQLCipher · RSA-4096 key exchange · Forward secrecy</Text>
          </View>
          <View style={s.activeDot} />
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  orb1: { top: -110, left: -90, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 140, right: -120, backgroundColor: Colors.orbs.teal },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 58, paddingBottom: 14, paddingHorizontal: 20, gap: 14,
  },
  backBtn: { padding: 4 },
  backIcon: { color: Colors.textPrimary, fontSize: 24 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  content: { padding: 20, paddingBottom: 50 },
  sectionLabel: {
    color: Colors.textTertiary, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.5, marginBottom: 10, marginLeft: 2,
  },
  card: {
    backgroundColor: Colors.glass.bg, borderRadius: 18,
    borderWidth: 0.5, borderColor: Colors.glass.border, overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 14,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    fontSize: 18,
  },
  rowLabel: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  rowSub:   { color: Colors.textTertiary, fontSize: 12, marginTop: 1 },
  chevron:  { color: Colors.textTertiary, fontSize: 20 },
  divider:  { height: 0.5, backgroundColor: Colors.glass.border, marginLeft: 68 },
  panicCard: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 18, padding: 20,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', gap: 10,
  },
  panicIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.glass.bgMedium,
    alignItems: 'center', justifyContent: 'center',
  },
  panicTitle: { color: Colors.textPrimary, fontWeight: '700', fontSize: 16 },
  panicDesc: {
    color: Colors.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 18,
  },
  setPanicBtn: {
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  setPanicRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  setPanicText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  lockTimeRow: {
    paddingHorizontal: 16, paddingBottom: 14,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border,
    paddingTop: 12,
  },
  lockTimeLabel: { color: Colors.textTertiary, fontSize: 12, marginBottom: 8 },
  lockTimes: { flexDirection: 'row', gap: 8 },
  lockTimeBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  lockTimeBtnActive: {
    backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong,
  },
  lockTimeText: { color: Colors.textSecondary, fontSize: 13 },
  encryptionCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(16,185,129,0.08)',
    borderRadius: 16, padding: 16, marginTop: 20,
    borderWidth: 0.5, borderColor: 'rgba(16,185,129,0.2)',
  },
  encryptTitle: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  encryptSub: { color: Colors.textTertiary, fontSize: 11, marginTop: 2 },
  activeDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: Colors.textPrimary,
  },
});
