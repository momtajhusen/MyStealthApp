// ═══════════════════════════════════════════════════
//  IntruderLogScreen.js — Failed Access Attempts
//  Front camera captures on wrong PIN entry
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

// Mock intruder log data
const LOGS = [
  {
    id: '1', date: 'Today, 11:42 PM',
    attempt: 3, code: '1234',
    location: 'New Delhi, IN',
    device: 'iPhone 14 Pro',
    hasSelfie: true,
    emoji: '😤',
  },
  {
    id: '2', date: 'Yesterday, 8:15 PM',
    attempt: 1, code: '0000',
    location: 'New Delhi, IN',
    device: 'iPhone 14 Pro',
    hasSelfie: false,
    emoji: '🤔',
  },
  {
    id: '3', date: 'Mar 8, 3:22 PM',
    attempt: 3, code: '1111',
    location: 'Mumbai, IN',
    device: 'iPhone 14 Pro',
    hasSelfie: true,
    emoji: '😮',
  },
];

export default function IntruderLogScreen() {
  const navigation = useNavigation();
  const [selected, setSelected] = useState(null);

  const clearAll = () => {
    Alert.alert('Clear All Logs', 'Delete all intruder captures? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: () => {} },
    ]);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.title}>Intruder Log</Text>
        <TouchableOpacity onPress={clearAll} style={s.clearBtn}>
          <View style={s.clearRow}>
            <MaterialCommunityIcons name="trash-can-outline" size={16} color={Colors.textPrimary} />
            <Text style={s.clearText}>Clear</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Stats bar */}
      <View style={s.statsBar}>
        <StatPill iconName="account-alert" label="Total" value={LOGS.length} />
        <StatPill iconName="camera" label="With Photo" value={LOGS.filter(l=>l.hasSelfie).length} />
        <StatPill iconName="map-marker" label="Locations" value="2 cities" />
      </View>

      {LOGS.length === 0 ? (
        <View style={s.emptyState}>
          <MaterialCommunityIcons name="shield-check-outline" size={60} color={Colors.textPrimary} />
          <Text style={s.emptyTitle}>No Intruders Detected</Text>
          <Text style={s.emptySub}>Failed access attempts will appear here with front camera captures</Text>
        </View>
      ) : (
        <FlatList
          data={LOGS}
          keyExtractor={i => i.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[s.logCard, selected === item.id && s.logCardSelected]}
              onPress={() => setSelected(selected === item.id ? null : item.id)}
              activeOpacity={0.8}
            >
              {/* Card Header */}
              <View style={s.logHeader}>
                {/* Selfie placeholder */}
                <View style={[s.selfieWrap, !item.hasSelfie && s.selfieWrapEmpty]}>
                  {item.hasSelfie ? (
                    <View style={s.selfie}>
                      <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
                    </View>
                  ) : (
                    <Text style={s.noSelfie}>No Photo</Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <View style={s.logMeta}>
                    <Text style={s.logDate}>{item.date}</Text>
                    <View style={[s.attemptBadge,
                      item.attempt >= 3 ? s.badgeDanger : s.badgeWarn
                    ]}>
                      <Text style={s.attemptText}>
                        {item.attempt}× fail
                      </Text>
                    </View>
                  </View>
                  <Text style={s.logCode}>Tried code: <Text style={{ color: Colors.textSecondary }}>"{item.code}"</Text></Text>
                  <View style={s.logLocationRow}>
                    <MaterialCommunityIcons name="map-marker" size={14} color={Colors.textTertiary} />
                    <Text style={s.logLocation}>{item.location}</Text>
                  </View>
                </View>
              </View>

              {/* Expanded details */}
              {selected === item.id && (
                <View style={s.logDetails}>
                  <View style={s.detailRow}>
                    <Text style={s.detailKey}>Device</Text>
                    <Text style={s.detailVal}>{item.device}</Text>
                  </View>
                  <View style={s.detailRow}>
                    <Text style={s.detailKey}>Location</Text>
                    <Text style={s.detailVal}>{item.location}</Text>
                  </View>
                  <View style={s.detailRow}>
                    <Text style={s.detailKey}>Photo</Text>
                    <View style={s.photoRow}>
                      <MaterialCommunityIcons
                        name={item.hasSelfie ? 'check' : 'close'}
                        size={14}
                        color={item.hasSelfie ? Colors.textPrimary : Colors.textTertiary}
                      />
                      <Text style={s.detailVal}>{item.hasSelfie ? 'Captured' : 'Not triggered'}</Text>
                    </View>
                  </View>
                  <View style={s.detailActions}>
                    {item.hasSelfie && (
                      <TouchableOpacity style={s.detailBtn}>
                        <Text style={s.detailBtnText}>View Full Photo</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={[s.detailBtn, s.detailBtnDanger]}>
                      <Text style={[s.detailBtnText, { color: Colors.textPrimary }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

function StatPill({ iconName, label, value }) {
  return (
    <View style={s.statPill}>
      <MaterialCommunityIcons name={iconName} size={18} color={Colors.textPrimary} />
      <View>
        <Text style={s.statValue}>{value}</Text>
        <Text style={s.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 300, height: 300, borderRadius: 150 },
  orb1: { top: -120, left: -100, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 120, right: -120, backgroundColor: Colors.orbs.teal },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 58, paddingBottom: 14, paddingHorizontal: 20, gap: 14,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  clearBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  clearText: { color: Colors.textPrimary, fontSize: 13, fontWeight: '600' },
  clearRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statsBar: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, marginBottom: 16,
  },
  statPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 14, padding: 12, borderWidth: 0.5,
    borderColor: Colors.glass.border,
    backgroundColor: Colors.glass.bg,
  },
  statValue: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  statLabel: { color: Colors.textTertiary, fontSize: 10 },
  list: { paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  logCard: {
    backgroundColor: Colors.glass.bg, borderRadius: 18,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    overflow: 'hidden',
  },
  logCardSelected: {
    borderColor: Colors.glass.borderStrong,
    backgroundColor: Colors.glass.bgMedium,
  },
  logHeader: {
    flexDirection: 'row', gap: 14, padding: 16, alignItems: 'center',
  },
  selfieWrap: {
    width: 64, height: 64, borderRadius: 12,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 1, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  selfieWrapEmpty: {
    backgroundColor: Colors.glass.bgMedium,
    borderColor: Colors.glass.border,
  },
  selfie: { alignItems: 'center', justifyContent: 'center' },
  noSelfie: { color: Colors.textTertiary, fontSize: 9, textAlign: 'center' },
  logMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  logDate: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  attemptBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeDanger: { backgroundColor: Colors.glass.bgStrong, borderWidth: 0.5, borderColor: Colors.glass.borderStrong },
  badgeWarn:   { backgroundColor: Colors.glass.bgStrong, borderWidth: 0.5, borderColor: Colors.glass.borderStrong },
  attemptText: { color: Colors.textSecondary, fontSize: 11, fontWeight: '700' },
  logCode: { color: Colors.textTertiary, fontSize: 12, marginBottom: 2 },
  logLocation: { color: Colors.textTertiary, fontSize: 12 },
  logLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logDetails: {
    padding: 16, paddingTop: 12,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border, gap: 8,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailKey: { color: Colors.textTertiary, fontSize: 12 },
  detailVal: { color: Colors.textSecondary, fontSize: 12, fontWeight: '500' },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  detailBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center',
  },
  detailBtnDanger: {
    backgroundColor: Colors.glass.bgMedium,
    borderColor: Colors.glass.border,
  },
  detailBtnText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  emptyState: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 40, gap: 12,
  },
  emptyTitle: { color: Colors.textPrimary, fontSize: 20, fontWeight: '700' },
  emptySub:   { color: Colors.textTertiary, fontSize: 13, textAlign: 'center', lineHeight: 18 },
});
