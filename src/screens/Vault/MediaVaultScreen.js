// ═══════════════════════════════════════════════════
//  MediaVaultScreen.js — Encrypted In-App Gallery
//  No save to phone · AES encrypted · Stealth filenames
// ═══════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, Dimensions, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

const { width } = Dimensions.get('window');
const GRID_COLS = 3;
const ITEM_SIZE = (width - 40 - 8 * (GRID_COLS - 1)) / GRID_COLS;

// Mock vault items
const VAULT_ITEMS = [
  { id: '1', type: 'image', storedAs: 'sys_temp_0912.dat', size: '2.1 MB',  date: 'Today' },
  { id: '2', type: 'video', storedAs: 'sys_temp_1023.dat', size: '14.3 MB', date: 'Today' },
  { id: '3', type: 'image', storedAs: 'sys_temp_1154.dat', size: '1.8 MB',  date: 'Yest.' },
  { id: '4', type: 'image', storedAs: 'sys_temp_1247.dat', size: '3.2 MB',  date: 'Yest.' },
  { id: '5', type: 'audio', storedAs: 'sys_temp_1389.dat', size: '4.7 MB',  date: 'Mon' },
  { id: '6', type: 'doc',   storedAs: 'sys_temp_1442.dat', size: '0.3 MB',  date: 'Sun' },
  { id: '7', type: 'image', storedAs: 'sys_temp_1501.dat', size: '2.9 MB',  date: 'Sat' },
  { id: '8', type: 'video', storedAs: 'sys_temp_1634.dat', size: '22.1 MB', date: 'Fri' },
  { id: '9', type: 'image', storedAs: 'sys_temp_1712.dat', size: '1.5 MB',  date: 'Thu' },
];

const TABS = ['All', 'Images', 'Videos', 'Audio', 'Docs'];
const FILTER_MAP = { All: null, Images: 'image', Videos: 'video', Audio: 'audio', Docs: 'doc' };
const TYPE_ICON = { image: 'image-outline', video: 'movie-open-outline', audio: 'music-note', doc: 'file-document-outline' };
const TYPE_BADGE_BG = {
  image: 'rgba(255,255,255,0.10)',
  video: 'rgba(255,255,255,0.10)',
  audio: 'rgba(255,255,255,0.10)',
  doc: 'rgba(255,255,255,0.10)',
};

export default function MediaVaultScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('All');
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState([]);

  const filter = FILTER_MAP[activeTab];
  const shown  = filter ? VAULT_ITEMS.filter(i => i.type === filter) : VAULT_ITEMS;

  const totalSize = VAULT_ITEMS.reduce((acc, i) => acc + parseFloat(i.size), 0).toFixed(1);

  const toggleSelect = (id) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, { top: -40, right: -40, backgroundColor: Colors.orbs.teal }]} />
      <View style={[s.orb, { bottom: 160, left: -90, backgroundColor: Colors.orbs.purple }]} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.title}>Media Vault</Text>
        <View style={s.headerRight}>
          <TouchableOpacity
            style={s.iconBtn}
            onPress={() => { setSelectMode(v => !v); setSelected([]); }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name={selectMode ? 'close' : 'checkbox-marked-outline'}
              size={18}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} activeOpacity={0.7}>
            <MaterialCommunityIcons name="download" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Storage Info */}
      <View style={s.storageCard}>
        <View style={s.storageInfo}>
          <MaterialCommunityIcons name="lock" size={24} color={Colors.textPrimary} />
          <View>
            <Text style={s.storageTitle}>{VAULT_ITEMS.length} items · {totalSize} MB</Text>
            <Text style={s.storageSub}>AES-256 encrypted · No external access</Text>
          </View>
        </View>
        <View style={s.storageBarBg}>
          <View style={[s.storageBarFill, { width: '34%' }]} />
        </View>
      </View>

      {/* Encrypted filename note */}
      <View style={s.encNote}>
        <View style={s.encNoteRow}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={14} color={Colors.textPrimary} />
          <Text style={s.encNoteText}>
            Files stored as <Text style={{ color: Colors.textPrimary, fontFamily: 'monospace' }}>sys_temp_XXXX.dat</Text> — unreadable by file managers
          </Text>
        </View>
      </View>

      {/* Tab Filter */}
      <View style={s.tabs}>
        {TABS.map(t => (
          <TouchableOpacity
            key={t}
            style={[s.tab, activeTab === t && s.tabActive]}
            onPress={() => setActiveTab(t)}
          >
            <Text style={[s.tabText, activeTab === t && s.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Grid */}
      <FlatList
        data={shown}
        keyExtractor={i => i.id}
        numColumns={GRID_COLS}
        columnWrapperStyle={s.row}
        contentContainerStyle={s.grid}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              s.gridItem,
              selectMode && selected.includes(item.id) && s.gridItemSelected,
            ]}
            activeOpacity={0.75}
            onPress={() => selectMode ? toggleSelect(item.id) : null}
            onLongPress={() => { setSelectMode(true); toggleSelect(item.id); }}
          >
            {/* Thumbnail placeholder */}
            <View style={[s.thumb, { backgroundColor: Colors.glass.bgMedium }]}>
              <MaterialCommunityIcons
                name={TYPE_ICON[item.type] ?? 'file-outline'}
                size={34}
                color={Colors.textPrimary}
              />
              {item.type === 'video' && (
                <View style={s.playBtn}>
                  <MaterialCommunityIcons name="play" size={12} color="#fff" />
                </View>
              )}
            </View>
            {/* Info */}
            <View style={s.itemInfo}>
              <Text style={s.itemSize}>{item.size}</Text>
              <Text style={s.itemDate}>{item.date}</Text>
            </View>
            {/* Encrypted label */}
            <View style={[s.typeBadge, { backgroundColor: TYPE_BADGE_BG[item.type] ?? 'rgba(255,255,255,0.10)' }]}>
              <Text style={s.typeBadgeText}>
                {item.type}
              </Text>
            </View>
            {/* Select indicator */}
            {selectMode && (
              <View style={[s.selectCircle, selected.includes(item.id) && s.selectCircleOn]}>
                {selected.includes(item.id) && <MaterialCommunityIcons name="check" size={12} color={Colors.textDark} />}
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      {/* Selection toolbar */}
      {selectMode && selected.length > 0 && (
        <View style={s.selectionBar}>
          <Text style={s.selectionCount}>{selected.length} selected</Text>
          <TouchableOpacity style={s.selBarBtn}>
            <Text style={s.selBarBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.selBarBtn, s.selBarBtnDanger]}>
            <Text style={[s.selBarBtnText, { color: Colors.textPrimary }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 220, height: 220, borderRadius: 110 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 58, paddingBottom: 14, paddingHorizontal: 20,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginLeft: 14 },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  storageCard: {
    marginHorizontal: 20, marginBottom: 12,
    backgroundColor: Colors.glass.bg,
    borderRadius: 16, padding: 14,
    borderWidth: 0.5, borderColor: Colors.glass.border, gap: 10,
  },
  storageInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  storageTitle: { color: Colors.textPrimary, fontWeight: '600', fontSize: 14 },
  storageSub:   { color: Colors.textTertiary, fontSize: 11, marginTop: 2 },
  storageBarBg: {
    height: 4, backgroundColor: Colors.glass.bgStrong, borderRadius: 2,
  },
  storageBarFill: {
    height: 4, backgroundColor: Colors.textPrimary, borderRadius: 2,
  },
  encNote: {
    marginHorizontal: 20, marginBottom: 12,
    backgroundColor: Colors.glass.bg, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  encNoteText: { color: Colors.textTertiary, fontSize: 11 },
  encNoteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  tabs: {
    flexDirection: 'row', paddingHorizontal: 20, gap: 6, marginBottom: 14,
  },
  tab: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 20,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  tabActive: {
    backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong,
  },
  tabText: { color: Colors.textSecondary, fontSize: 12 },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '700' },
  grid: { paddingHorizontal: 20, paddingBottom: 40 },
  row: { gap: 8, marginBottom: 8 },
  gridItem: {
    width: ITEM_SIZE, borderRadius: 14,
    backgroundColor: Colors.glass.bg,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    overflow: 'hidden',
  },
  gridItemSelected: {
    borderColor: Colors.textPrimary, borderWidth: 2,
  },
  thumb: {
    width: '100%', height: ITEM_SIZE,
    alignItems: 'center', justifyContent: 'center',
  },
  playBtn: {
    position: 'absolute', bottom: 6, right: 6,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  itemInfo: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 8, paddingTop: 6, paddingBottom: 2,
  },
  itemSize: { color: Colors.textTertiary, fontSize: 9 },
  itemDate: { color: Colors.textTertiary, fontSize: 9 },
  typeBadge: {
    alignSelf: 'flex-start', marginHorizontal: 8, marginBottom: 8,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  typeBadgeText: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', color: Colors.textSecondary },
  selectCircle: {
    position: 'absolute', top: 6, right: 6,
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5, borderColor: Colors.glass.borderStrong,
    backgroundColor: Colors.glass.bgMedium,
    alignItems: 'center', justifyContent: 'center',
  },
  selectCircleOn: {
    backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary,
  },
  selectionBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.bg,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border,
    paddingHorizontal: 20, paddingVertical: 14,
    gap: 12,
  },
  selectionCount: { flex: 1, color: Colors.textPrimary, fontWeight: '600' },
  selBarBtn: {
    paddingHorizontal: 18, paddingVertical: 9,
    backgroundColor: Colors.glass.bgMedium, borderRadius: 12,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  selBarBtnDanger: {
    backgroundColor: Colors.glass.bgMedium, borderColor: Colors.glass.border,
  },
  selBarBtnText: { color: Colors.textSecondary, fontWeight: '600', fontSize: 13 },
});
