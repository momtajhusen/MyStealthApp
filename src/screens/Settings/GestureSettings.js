// ═══════════════════════════════════════════════════
//  GestureSettings.js — Panic & Gesture Controls
//  Shake · Flip · Pocket Lock · Power Kill
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Switch, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Slider from '@react-native-community/slider';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

const ACTIONS = [
  { id: 'lock',    label: 'Lock & Go Calculator',  icon: 'lock' },
  { id: 'archive', label: 'Archive All Chats',      icon: 'archive-outline' },
  { id: 'hide',    label: 'Hide App from Recents',  icon: 'eye-off' },
  { id: 'wipe',    label: 'Wipe Session Data',      icon: 'trash-can-outline' },
];

export default function GestureSettings() {
  const navigation = useNavigation();

  const [shakeOn,     setShake]   = useState(true);
  const [flipOn,      setFlip]    = useState(false);
  const [pocketOn,    setPocket]  = useState(true);
  const [powerOn,     setPower]   = useState(true);
  const [doubleTapOn, setDouble]  = useState(false);

  const [shakeAction,  setSA] = useState('lock');
  const [flipAction,   setFA] = useState('archive');
  const [pocketAction, setPA] = useState('lock');
  const [powerAction,  setPwA] = useState('archive');
  const [doubleTapAct, setDTA] = useState('hide');

  const [shakeSens, setShakeSens] = useState(1.8);
  const [proximityDist, setProx]  = useState(5);

  const GESTURES = [
    {
      id: 'shake', icon: 'vibrate', label: 'Shake Phone',
      sub: `Shake sensitivity: ${shakeSens.toFixed(1)}G`,
      value: shakeOn, toggle: setShake,
      action: shakeAction, setAction: setSA,
      extra: (
        <View style={{ marginTop: 12 }}>
          <Text style={s.sliderLabel}>Sensitivity: {shakeSens.toFixed(1)}G</Text>
          <Slider
            minimumValue={0.8} maximumValue={3.0} step={0.1}
            value={shakeSens} onValueChange={setShakeSens}
            minimumTrackTintColor={Colors.textPrimary}
            maximumTrackTintColor={Colors.glass.bgStrong}
            thumbTintColor={Colors.textPrimary}
          />
        </View>
      ),
    },
    {
      id: 'flip', icon: 'screen-rotation', label: 'Face Down Flip',
      sub: 'Place phone face-down to trigger',
      value: flipOn, toggle: setFlip,
      action: flipAction, setAction: setFA,
    },
    {
      id: 'pocket', icon: 'pocket', label: 'Pocket Lock',
      sub: `Proximity threshold: ${proximityDist}cm`,
      value: pocketOn, toggle: setPocket,
      action: pocketAction, setAction: setPA,
      extra: (
        <View style={{ marginTop: 12 }}>
          <Text style={s.sliderLabel}>Proximity: {proximityDist}cm</Text>
          <Slider
            minimumValue={2} maximumValue={10} step={1}
            value={proximityDist} onValueChange={setProx}
            minimumTrackTintColor={Colors.textPrimary}
            maximumTrackTintColor={Colors.glass.bgStrong}
            thumbTintColor={Colors.textPrimary}
          />
        </View>
      ),
    },
    {
      id: 'power', icon: 'power', label: 'Triple Power Press',
      sub: 'Press power button 3× rapidly',
      value: powerOn, toggle: setPower,
      action: powerAction, setAction: setPwA,
    },
    {
      id: 'doubletap', icon: 'gesture-double-tap', label: 'Double Tap Back',
      sub: 'Tap back of phone twice',
      value: doubleTapOn, toggle: setDouble,
      action: doubleTapAct, setAction: setDTA,
    },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, { top: -40, right: -40, backgroundColor: Colors.orbs.warm }]} />
      <View style={[s.orb, { bottom: 160, left: -80, backgroundColor: Colors.orbs.purple }]} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.title}>Gesture Controls</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* Info Banner */}
        <View style={s.infoBanner}>
          <View style={s.infoIconWrap}>
            <MaterialCommunityIcons name="flash" size={20} color={Colors.textPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.infoTitle}>Emergency Kill Switch</Text>
            <Text style={s.infoSub}>Configure gestures to instantly lock or hide Ghost in emergency situations</Text>
          </View>
        </View>

        {GESTURES.map((g, i) => (
          <View key={i} style={s.gestureCard}>
            <View style={s.gestureHeader}>
              <View style={s.gestureIconWrap}>
                <MaterialCommunityIcons name={g.icon} size={22} color={Colors.textPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.gestureName}>{g.label}</Text>
                <Text style={s.gestureSub}>{g.sub}</Text>
              </View>
              <Switch
                value={g.value}
                onValueChange={g.toggle}
                trackColor={{ false: Colors.glass.bgStrong, true: 'rgba(255,255,255,0.25)' }}
                thumbColor={g.value ? Colors.textPrimary : Colors.textTertiary}
              />
            </View>

            {g.value && (
              <View style={s.actionSection}>
                <Text style={s.actionLabel}>Action:</Text>
                <View style={s.actionGrid}>
                  {ACTIONS.map(a => (
                    <TouchableOpacity
                      key={a.id}
                      style={[s.actionBtn, g.action === a.id && s.actionBtnActive]}
                      onPress={() => g.setAction(a.id)}
                    >
                      <MaterialCommunityIcons
                        name={a.icon}
                        size={18}
                        color={Colors.textPrimary}
                      />
                      <Text style={[s.actionText, g.action === a.id && { color: Colors.textPrimary }]}>
                        {a.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {g.extra}
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity style={s.saveBtn} activeOpacity={0.8}>
          <Text style={s.saveBtnText}>Save Gesture Settings</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 240, height: 240, borderRadius: 120 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 58, paddingBottom: 14, paddingHorizontal: 20, gap: 14,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  content: { padding: 20, paddingBottom: 50 },
  infoBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, padding: 16, marginBottom: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  infoTitle: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  infoSub:   { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  gestureCard: {
    backgroundColor: Colors.glass.bg, borderRadius: 18,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    marginBottom: 12, overflow: 'hidden',
  },
  gestureHeader: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 12,
  },
  gestureIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.glass.bgMedium,
    alignItems: 'center', justifyContent: 'center',
  },
  gestureName: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  gestureSub:  { color: Colors.textTertiary, fontSize: 12, marginTop: 2 },
  actionSection: {
    padding: 16, paddingTop: 0,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border,
    paddingTop: 12,
  },
  actionLabel: { color: Colors.textTertiary, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  actionBtnActive: {
    backgroundColor: Colors.glass.bgStrong,
    borderColor: Colors.glass.borderStrong,
  },
  actionText: { color: Colors.textSecondary, fontSize: 12 },
  sliderLabel: { color: Colors.textTertiary, fontSize: 12, marginBottom: 6 },
  saveBtn: {
    backgroundColor: Colors.textPrimary, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  saveBtnText: { color: Colors.textDark, fontWeight: '700', fontSize: 16 },
});
