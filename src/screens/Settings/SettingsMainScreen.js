// ═══════════════════════════════════════════════════
//  SettingsMainScreen.js — Stealth Hub
//  All privacy & disguise options
// ═══════════════════════════════════════════════════

import React, { useRef, useEffect } from 'react';
import {
  View, Text, ScrollView,
  StyleSheet, Animated, StatusBar, Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { MicroTap } from '../../components/MicroMotion';

const SETTINGS = [
  {
    section: 'IDENTITY',
    items: [
      { icon: 'incognito', label: 'App Disguise',       sub: 'Calculator',       screen: 'AppDisguise' },
      { icon: 'bell', label: 'Notification Mask',  sub: 'System Mode',      screen: 'NotificationMask' },
      { icon: 'shield-lock', label: 'Security Settings',  sub: 'Change PIN / Panic', screen: 'SecuritySettings' },
    ],
  },
  {
    section: 'PANIC & GESTURES',
    items: [
      { icon: 'gesture-double-tap', label: 'Gesture Controls',   sub: 'Shake · Flip · Pocket', screen: 'GestureSettings' },
    ],
  },
  {
    section: 'VAULT',
    items: [
      { icon: 'folder-lock', label: 'Media Vault',         sub: 'Encrypted gallery',  screen: 'MediaVault' },
      { icon: 'account-alert', label: 'Intruder Log',         sub: '0 attempts today',   screen: 'IntruderLog' },
      { icon: 'web', label: 'Private Browser',      sub: 'No history mode',    screen: 'PrivateBrowser' },
    ],
  },
  {
    section: 'ABOUT',
    items: [
      { icon: 'information-outline', label: 'App Version',         sub: 'Ghost v2.4.0',       screen: null },
      { icon: 'key', label: 'Encryption Status',   sub: 'AES-256-GCM Active', screen: null },
    ],
  },
];

// Quick toggles
const TOGGLES = [
  { icon: 'camera', label: 'Intruder Selfie',   key: 'intruder',   default: true },
  { icon: 'cellphone-screenshot', label: 'Screenshot Block',  key: 'screenshot', default: true },
  { icon: 'weather-night', label: 'Dark Stealth Mode', key: 'stealth',    default: true },
  { icon: 'eye-off', label: 'Recent App Mask',  key: 'recents',    default: true },
];

export default function SettingsMainScreen() {
  const navigation = useNavigation();
  const fadeAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, { top: -60, left: -60, backgroundColor: Colors.orbs.purple }]} />
      <View style={[s.orb, { bottom: 120, right: -80, backgroundColor: Colors.orbs.teal }]} />

      {/* Header */}
      <View style={s.header}>
        <MicroTap onPress={() => navigation.goBack()} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </MicroTap>
        <Text style={s.title}>Stealth Hub</Text>
        <View style={s.versionBadge}>
          <Text style={s.versionText}>v2.4</Text>
        </View>
      </View>

      <Animated.ScrollView style={{ opacity: fadeAnim }} showsVerticalScrollIndicator={false}>

        {/* Status Card */}
        <View style={s.statusCard}>
          <View style={s.statusRow}>
            <View style={s.statusDot} />
            <Text style={s.statusLabel}>Ghost Shield · Active</Text>
          </View>
          <Text style={s.statusSub}>All stealth features operational</Text>
        </View>

        {/* Quick Toggles */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>QUICK TOGGLES</Text>
          <View style={s.toggleGrid}>
            {TOGGLES.map((t, i) => (
              <ToggleTile key={i} item={t} />
            ))}
          </View>
        </View>

        {/* Settings Sections */}
        {SETTINGS.map((sec, si) => (
          <View key={si} style={s.section}>
            <Text style={s.sectionTitle}>{sec.section}</Text>
            <View style={s.card}>
              {sec.items.map((item, ii) => (
                <React.Fragment key={ii}>
                  <SettingRow item={item} navigation={navigation} />
                  {ii < sec.items.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}

        {/* Danger Zone */}
        <View style={[s.section, { marginBottom: 40 }]}>
          <Text style={s.sectionTitle}>DANGER ZONE</Text>
          <View style={s.card}>
            <MicroTap style={s.dangerRow} pressedScale={0.99} accessibilityRole="button" accessibilityLabel="Wipe all data">
              <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
                <MaterialCommunityIcons name="trash-can-outline" size={20} color={Colors.textPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.itemLabel}>Wipe All Data</Text>
                <Text style={s.itemSub}>Delete all chats, vault & keys</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
            </MicroTap>
          </View>
        </View>

      </Animated.ScrollView>
    </View>
  );
}

function SettingRow({ item, navigation }) {
  return (
    <MicroTap
      style={s.settingRow}
      pressedScale={0.99}
      onPress={() => item.screen && navigation.navigate(item.screen)}
      disabled={!item.screen}
    >
      <View style={[s.iconWrap, { backgroundColor: Colors.glass.bgMedium, borderWidth: 0.5, borderColor: Colors.glass.border }]}>
        <MaterialCommunityIcons name={item.icon} size={20} color={Colors.textPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.itemLabel}>{item.label}</Text>
        <Text style={s.itemSub}>{item.sub}</Text>
      </View>
      {item.screen && <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />}
    </MicroTap>
  );
}

function ToggleTile({ item }) {
  const [val, setVal] = React.useState(item.default);
  return (
    <View style={s.toggleTile}>
      <View style={s.toggleLeft}>
        <View style={s.toggleIconWrap}>
          <MaterialCommunityIcons name={item.icon} size={20} color={Colors.textPrimary} />
        </View>
        <Text style={s.toggleLabel} numberOfLines={2}>{item.label}</Text>
      </View>
      <Switch
        value={val}
        onValueChange={setVal}
        trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.22)' }}
        thumbColor={val ? Colors.textPrimary : Colors.textTertiary}
        ios_backgroundColor={Colors.glass.bgStrong}
        style={s.toggleSwitch}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 260, height: 260, borderRadius: 130 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 58, paddingBottom: 14, paddingHorizontal: 20,
    gap: 14,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: Colors.textPrimary, letterSpacing: 0.3 },
  versionBadge: {
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  versionText: { color: Colors.textTertiary, fontSize: 11 },
  statusCard: {
    marginHorizontal: 20, marginBottom: 8,
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, padding: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  statusDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.textPrimary,
  },
  statusLabel: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  statusSub:   { color: Colors.textTertiary, fontSize: 12 },
  section: { paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: {
    color: Colors.textTertiary, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.5, marginBottom: 10, marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 18, overflow: 'hidden',
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 14,
  },
  dangerRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 14,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  itemLabel: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  itemSub:   { color: Colors.textTertiary, fontSize: 12, marginTop: 1 },
  divider:   { height: 0.5, backgroundColor: Colors.glass.border, marginLeft: 68 },
  toggleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  toggleTile: {
    flex: 1, minWidth: '45%',
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, padding: 14,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    minHeight: 72,
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  toggleIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleLabel: { color: Colors.textSecondary, fontSize: 12, flex: 1, lineHeight: 16 },
  toggleSwitch: { transform: [{ scaleX: 0.92 }, { scaleY: 0.92 }] },
});
