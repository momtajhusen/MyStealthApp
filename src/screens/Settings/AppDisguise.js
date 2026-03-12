// ═══════════════════════════════════════════════════
//  AppDisguise.js — Icon & App Name Changer
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, TextInput, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

const DISGUISES = [
  { id: 'calc',     icon: 'calculator-variant',      name: 'Calculator',     subtitle: 'Default disguise (recommended)' },
  { id: 'notes',    icon: 'note-text-outline',       name: 'My Notes',       subtitle: 'Looks like a notes app' },
  { id: 'weather',  icon: 'weather-partly-cloudy',   name: 'Weather',        subtitle: 'Looks like weather widget' },
  { id: 'health',   icon: 'heart-pulse',             name: 'Health Tracker', subtitle: 'Looks like fitness app' },
  { id: 'scanner',  icon: 'file-document-outline',   name: 'Doc Scanner',    subtitle: 'Looks like document scanner' },
  { id: 'clock',    icon: 'clock-outline',           name: 'World Clock',    subtitle: 'Looks like clock app' },
  { id: 'custom',   icon: 'pencil',                  name: 'Custom…',        subtitle: 'Set your own name & icon' },
];

export default function AppDisguise() {
  const navigation = useNavigation();
  const [selected, setSelected] = useState('calc');
  const [customName, setCustomName] = useState('');
  const [customEmoji, setCustomEmoji] = useState('');
  const [recentsMask, setRecentsMask] = useState('white'); // white | black | blur

  const active = DISGUISES.find(d => d.id === selected);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.title}>App Disguise</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* Live Preview */}
        <View style={s.previewSection}>
          <Text style={s.sectionLabel}>PREVIEW</Text>
          <View style={s.previewPhone}>
            <View style={s.phoneScreen}>
              <View style={s.appIcon}>
                {selected === 'custom' ? (
                  customEmoji ? (
                    <Text style={{ fontSize: 34 }}>{customEmoji}</Text>
                  ) : (
                    <MaterialCommunityIcons name="help-circle-outline" size={36} color={Colors.textSecondary} />
                  )
                ) : (
                  <MaterialCommunityIcons name={active?.icon ?? 'apps'} size={36} color={Colors.textPrimary} />
                )}
              </View>
              <Text style={s.appLabel}>
                {selected === 'custom' ? (customName || 'Custom') : active?.name}
              </Text>
            </View>
          </View>
          <Text style={s.previewSub}>This is how the app icon appears on your home screen</Text>
        </View>

        {/* Disguise options */}
        <Text style={s.sectionLabel}>CHOOSE DISGUISE</Text>
        <View style={s.disguiseGrid}>
          {DISGUISES.map(d => (
            <TouchableOpacity
              key={d.id}
              style={[s.disguiseCard, selected === d.id && s.disguiseCardActive]}
              onPress={() => setSelected(d.id)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name={d.icon} size={28} color={selected === d.id ? Colors.textPrimary : Colors.textSecondary} />
              <Text style={[s.disguiseName, selected === d.id && { color: Colors.textPrimary }]}>
                {d.name}
              </Text>
              <Text style={s.disguiseSub}>{d.subtitle}</Text>
              {selected === d.id && (
                <View style={s.selectedBadge}>
                  <Text style={s.selectedBadgeText}>Active</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Custom input */}
        {selected === 'custom' && (
          <View style={s.customForm}>
            <Text style={s.sectionLabel}>CUSTOM DETAILS</Text>
            <View style={s.inputRow}>
              <TextInput
                style={[s.input, { width: 70, textAlign: 'center', fontSize: 28 }]}
                placeholder="icon"
                placeholderTextColor={Colors.textTertiary}
                value={customEmoji}
                onChangeText={setCustomEmoji}
                maxLength={2}
              />
              <TextInput
                style={[s.input, { flex: 1 }]}
                placeholder="App name (e.g. Voice Memo)"
                placeholderTextColor={Colors.textTertiary}
                value={customName}
                onChangeText={setCustomName}
              />
            </View>
          </View>
        )}

        {/* Recents Mask */}
        <Text style={[s.sectionLabel, { marginTop: 20 }]}>RECENT APPS SCREEN MASK</Text>
        <View style={s.recentsCard}>
          <Text style={s.recentsDesc}>
            What appears in the recent apps switcher (prevents chat preview from being seen)
          </Text>
          <View style={s.recentBtns}>
            {[
              { id: 'white', label: 'White Screen', icon: 'rectangle' },
              { id: 'black', label: 'Black Screen', icon: 'rectangle-outline' },
              { id: 'blur',  label: 'Blurred',      icon: 'blur' },
            ].map(({ id, label, icon }) => (
              <TouchableOpacity
                key={id}
                style={[s.recentBtn, recentsMask === id && s.recentBtnActive]}
                onPress={() => setRecentsMask(id)}
              >
                <View style={s.recentBtnRow}>
                  <MaterialCommunityIcons
                    name={icon}
                    size={16}
                    color={recentsMask === id ? Colors.textPrimary : Colors.textSecondary}
                  />
                  <Text style={[s.recentBtnText, recentsMask === id && { color: Colors.textPrimary }]}>
                    {label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={s.saveBtn}>
          <Text style={s.saveBtnText}>Apply Disguise</Text>
        </TouchableOpacity>

        <View style={s.warningBox}>
          <MaterialCommunityIcons name="alert-circle-outline" size={18} color={Colors.textPrimary} />
          <Text style={s.warningText}>
            App restart required to apply icon changes. The app will briefly show its real name before disguising.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  orb1: { top: -120, left: -110, backgroundColor: Colors.orbs.purple },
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
    letterSpacing: 1.5, marginBottom: 12, marginLeft: 2,
  },
  previewSection: { alignItems: 'center', marginBottom: 24 },
  previewPhone: {
    width: 140, height: 240,
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 24, borderWidth: 2, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  phoneScreen: { alignItems: 'center', gap: 8 },
  appIcon: {
    width: 72, height: 72, borderRadius: 18,
    backgroundColor: Colors.glass.bgStrong,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 }, shadowRadius: 12,
  },
  appLabel: { color: Colors.textPrimary, fontSize: 12, fontWeight: '500' },
  previewSub: { color: Colors.textTertiary, fontSize: 11, textAlign: 'center' },
  disguiseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  disguiseCard: {
    width: '30%', flex: 1, minWidth: 100,
    backgroundColor: Colors.glass.bg, borderRadius: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    padding: 14, alignItems: 'center', gap: 6, position: 'relative',
  },
  disguiseCardActive: {
    borderColor: Colors.glass.borderStrong,
    backgroundColor: Colors.glass.bgMedium,
  },
  disguiseName: { color: Colors.textPrimary, fontWeight: '600', fontSize: 12, textAlign: 'center' },
  disguiseSub:  { color: Colors.textTertiary, fontSize: 10, textAlign: 'center' },
  selectedBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: Colors.textPrimary, borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  selectedBadgeText: { color: Colors.textDark, fontSize: 8, fontWeight: '700' },
  customForm: { marginTop: 4, marginBottom: 4 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: {
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    color: Colors.textPrimary, fontSize: 14,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  recentsCard: {
    backgroundColor: Colors.glass.bg, borderRadius: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    padding: 16, marginBottom: 8,
  },
  recentsDesc: { color: Colors.textSecondary, fontSize: 13, marginBottom: 12, lineHeight: 18 },
  recentBtns: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  recentBtn: {
    paddingHorizontal: 14, paddingVertical: 9,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  recentBtnActive: {
    backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong,
  },
  recentBtnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  recentBtnText: { color: Colors.textSecondary, fontSize: 13 },
  saveBtn: {
    backgroundColor: Colors.textPrimary, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginTop: 16,
  },
  saveBtnText: { color: Colors.textDark, fontWeight: '700', fontSize: 16 },
  warningBox: {
    flexDirection: 'row', gap: 10,
    backgroundColor: Colors.glass.bg,
    borderRadius: 12, padding: 14, marginTop: 12,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  warningText: { color: Colors.textSecondary, fontSize: 12, flex: 1, lineHeight: 16 },
});
