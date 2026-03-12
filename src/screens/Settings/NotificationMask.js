// ═══════════════════════════════════════════════════
//  NotificationMask.js — Ghost Notification Settings
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, ScrollView, Animated,
  StyleSheet, Switch, TextInput, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';

const NOTIF_MODES = [
  {
    id: 'system',
    icon: 'cog',
    title: 'System Mode',
    desc: 'Shows as "System Update Available" or "Google Play Services"',
    examples: ['System Update Available', 'Google Play Services error', 'Security patch ready'],
  },
  {
    id: 'social',
    icon: 'account-multiple',
    title: 'Social Mode',
    desc: 'Disguised as social media notification',
    examples: ['New friend suggestion', 'You have 2 new likes', 'Someone commented on your post'],
  },
  {
    id: 'blank',
    icon: 'bell-off-outline',
    title: 'Blank Mode',
    desc: 'Zero text, zero icon — completely silent notification',
    examples: ['(empty)'],
  },
  {
    id: 'custom',
    icon: 'pencil',
    title: 'Custom Mapping',
    desc: 'Map each contact to a specific fake notification',
    examples: [],
  },
];

const VIBE_PATTERNS = [
  { id: 'morse_call',    label: '· · — (Call)',    pattern: [80,60,80,60,200] },
  { id: 'morse_msg',     label: '— (Message)',      pattern: [300] },
  { id: 'double',        label: '· · (Double tap)', pattern: [80,80,80] },
  { id: 'none',          label: 'Silent',            pattern: [] },
];

const CUSTOM_MAPS = [
  { contact: 'Alpha', fakeNotif: 'Recharge Successful' },
  { contact: 'Raven', fakeNotif: 'OTP: 847261' },
];

export default function NotificationMask() {
  const navigation = useNavigation();
  const enterStyle = useFadeSlideIn({ distance: 8, duration: 220 });
  const [activeMode, setMode] = useState('system');
  const [vibeIdx, setVibe]    = useState(0);
  const [maps, setMaps]       = useState(CUSTOM_MAPS);
  const [newContact, setNC]   = useState('');
  const [newFake, setNF]      = useState('');

  const addMap = () => {
    if (!newContact || !newFake) return;
    setMaps(m => [...m, { contact: newContact, fakeNotif: newFake }]);
    setNC(''); setNF('');
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <Animated.View style={[{ flex: 1 }, enterStyle]}>
      <View style={s.header}>
        <MicroTap onPress={() => navigation.goBack()} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </MicroTap>
        <Text style={s.title}>Notification Mask</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* Mode Selector */}
        <Text style={s.sectionLabel}>NOTIFICATION STYLE</Text>
        {NOTIF_MODES.map(m => (
          <MicroTap
            key={m.id}
            style={[s.modeCard, activeMode === m.id && s.modeCardActive]}
            onPress={() => setMode(m.id)}
            pressedScale={0.99}
          >
            <View style={s.modeHeader}>
              <MaterialCommunityIcons name={m.icon} size={22} color={Colors.textPrimary} />
              <View style={{ flex: 1 }}>
                <Text style={s.modeTitle}>{m.title}</Text>
                <Text style={s.modeDesc}>{m.desc}</Text>
              </View>
              <View style={[s.radio, activeMode === m.id && s.radioActive]}>
                {activeMode === m.id && <View style={s.radioDot} />}
              </View>
            </View>
            {activeMode === m.id && m.examples.length > 0 && (
              <View style={s.examples}>
                <Text style={s.examplesLabel}>Preview:</Text>
                {m.examples.map((e, i) => (
                  <View key={i} style={s.notifPreview}>
                    <MaterialCommunityIcons name={m.icon} size={16} color={Colors.textSecondary} />
                    <Text style={s.notifText}>{e}</Text>
                  </View>
                ))}
              </View>
            )}
          </MicroTap>
        ))}

        {/* Custom Mapping */}
        {activeMode === 'custom' && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>CONTACT TO FAKE NOTIFICATION MAP</Text>
            {maps.map((m, i) => (
              <View key={i} style={s.mapRow}>
                <View style={s.mapLeft}>
                  <Text style={s.mapContact}>{m.contact}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.textTertiary} />
                  <Text style={s.mapFake}>{m.fakeNotif}</Text>
                </View>
                <MicroTap onPress={() => setMaps(mm => mm.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel="Remove">
                  <MaterialCommunityIcons name="close" size={18} color={Colors.textSecondary} />
                </MicroTap>
              </View>
            ))}
            <View style={s.addMapForm}>
              <TextInput
                style={s.mapInput}
                placeholder="Contact name"
                placeholderTextColor={Colors.textTertiary}
                value={newContact}
                onChangeText={setNC}
              />
              <TextInput
                style={s.mapInput}
                placeholder="Fake notification text"
                placeholderTextColor={Colors.textTertiary}
                value={newFake}
                onChangeText={setNF}
              />
              <MicroTap style={s.addBtn} onPress={addMap} pressedScale={0.985} accessibilityRole="button" accessibilityLabel="Add rule">
                <Text style={s.addBtnText}>Add Rule</Text>
              </MicroTap>
            </View>
          </View>
        )}

        {/* Vibration Pattern */}
        <Text style={[s.sectionLabel, { marginTop: 20 }]}>VIBRATION PATTERN (MORSE CODE)</Text>
        <View style={s.vibeGrid}>
          {VIBE_PATTERNS.map((v, i) => (
            <MicroTap
              key={i}
              style={[s.vibeBtn, vibeIdx === i && s.vibeBtnActive]}
              onPress={() => setVibe(i)}
              pressedScale={0.99}
            >
              <Text style={[s.vibeLabel, vibeIdx === i && { color: Colors.textPrimary }]}>
                {v.label}
              </Text>
            </MicroTap>
          ))}
        </View>

        {/* Save */}
        <MicroTap style={s.saveBtn} pressedScale={0.985} accessibilityRole="button" accessibilityLabel="Save">
          <Text style={s.saveBtnText}>Save Settings</Text>
        </MicroTap>

      </ScrollView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  orb1: { top: -120, left: -100, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 140, right: -130, backgroundColor: Colors.orbs.teal },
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
  section: { marginTop: 16 },
  modeCard: {
    backgroundColor: Colors.glass.bg, borderRadius: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    marginBottom: 10, padding: 16, overflow: 'hidden',
  },
  modeCardActive: {
    borderColor: Colors.glass.borderStrong,
    backgroundColor: Colors.glass.bgMedium,
  },
  modeHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  modeTitle: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  modeDesc:  { color: Colors.textTertiary, fontSize: 12, marginTop: 2 },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5, borderColor: Colors.textTertiary,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: Colors.textPrimary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.textPrimary },
  examples: {
    marginTop: 12, paddingTop: 12,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border,
    gap: 6,
  },
  examplesLabel: { color: Colors.textTertiary, fontSize: 11, marginBottom: 4 },
  notifPreview: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  notifText: { color: Colors.textSecondary, fontSize: 13 },
  mapRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    padding: 12, marginBottom: 8,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    justifyContent: 'space-between',
  },
  mapLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  mapContact: { color: Colors.textPrimary, fontWeight: '600', fontSize: 13 },
  mapArrow:   { color: Colors.textTertiary, fontSize: 13 },
  mapFake:    { color: Colors.textSecondary, fontSize: 13, flex: 1 },
  addMapForm: { gap: 8 },
  mapInput: {
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    color: Colors.textPrimary, fontSize: 13,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  addBtn: {
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 12, paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
  },
  addBtnText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  vibeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  vibeBtn: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  vibeBtnActive: {
    backgroundColor: Colors.glass.bgStrong,
    borderColor: Colors.glass.borderStrong,
  },
  vibeLabel: { color: Colors.textSecondary, fontSize: 13 },
  saveBtn: {
    backgroundColor: Colors.textPrimary, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginTop: 10,
  },
  saveBtnText: { color: Colors.textDark, fontWeight: '700', fontSize: 16 },
});
