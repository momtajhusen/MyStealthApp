// ═══════════════════════════════════════════════════
//  DashboardScreen.js — Recent Chats + Call Logs
//  Full Glassmorphism + Material Design 3
// ═══════════════════════════════════════════════════

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  Animated, StatusBar, Dimensions, TextInput, Image, PanResponder, Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap } from '../../components/MicroMotion';

const { width } = Dimensions.get('window');
const TAB_W = (width - 40) / 3;

const avatarFor = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=111111&color=ffffff&size=128&rounded=true&bold=true`;

// ── Mock Data ─────────────────────────────────────
const CHATS = [
  { id: '1', name: 'Alpha',   avatarUrl: avatarFor('Alpha'),   avatarIcon: 'account',      msg: 'Tomorrow same time?',         time: '11:42 PM', unread: 2, online: true,  type: 'chat' },
  { id: '2', name: 'Raven',   avatarUrl: avatarFor('Raven'),   avatarIcon: 'bird',         msg: 'File sent',                   time: '9:14 PM',  unread: 0, online: false, type: 'chat' },
  { id: '3', name: 'Ghost-7', avatarUrl: avatarFor('Ghost-7'), avatarIcon: 'ghost',        msg: 'Missed call · 23 min',        time: 'Tue',      unread: 1, online: true,  type: 'call' },
  { id: '4', name: 'Nova',    avatarUrl: avatarFor('Nova'),    avatarIcon: 'star-four-points', msg: 'Encrypted message',       time: 'Mon',      unread: 0, online: true,  type: 'chat' },
  { id: '5', name: 'Shadow',  avatarUrl: avatarFor('Shadow'),  avatarIcon: 'weather-night', msg: 'Self-destruct in 3 min',     time: 'Sun',      unread: 0, online: false, type: 'chat' },
  { id: '6', name: 'Cipher',  avatarUrl: avatarFor('Cipher'),  avatarIcon: 'lock',         msg: 'Media file · tap to decrypt', time: 'Sat',      unread: 3, online: false, type: 'chat' },
];

const TABS = ['Chats', 'Calls', 'Vault'];
const VAULT_ACTIONS = [
  { id: 'vault_media', icon: 'folder-lock', label: 'Media Vault', sub: 'Encrypted gallery', screen: 'MediaVault' },
  { id: 'vault_intruder', icon: 'account-alert', label: 'Intruder Log', sub: 'Access attempts', screen: 'IntruderLog' },
  { id: 'vault_browser', icon: 'web', label: 'Private Browser', sub: 'No history mode', screen: 'PrivateBrowser' },
];

export default function DashboardScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState(0);
  const [search, setSearch]       = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [chats, setChats] = useState(() => CHATS.map(c => ({ ...c, pinned: false, muted: false, blocked: false })));
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuItem, setMenuItem] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const tabLinePos = useRef(new Animated.Value(0)).current;
  const activeTabRef = useRef(activeTab);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 600, useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const switchTab = (i) => {
    setActiveTab(i);
    Animated.spring(tabLinePos, {
      toValue: i * ((width - 40) / 3),
      tension: 120, friction: 8, useNativeDriver: true,
    }).start();
  };

  const visibleChats = chats.filter(c => !c.blocked);
  const filtered = visibleChats
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const tabData =
    activeTab === 0
      ? filtered.filter(x => x.type === 'chat')
      : activeTab === 1
        ? filtered.filter(x => x.type === 'call')
        : VAULT_ACTIONS;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => {
        if (searchOpen || menuOpen) return false;
        const dx = Math.abs(g.dx);
        const dy = Math.abs(g.dy);
        return dx > 14 && dx > dy * 1.6;
      },
      onPanResponderRelease: (_, g) => {
        if (searchOpen || menuOpen) return;
        const current = activeTabRef.current;
        if (Math.abs(g.dx) < 40) return;
        if (g.dx < 0 && current < TABS.length - 1) switchTab(current + 1);
        if (g.dx > 0 && current > 0) switchTab(current - 1);
      },
    })
  ).current;

  const openMenu = (item, anchor) => {
    setMenuItem(item);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setMenuItem(null);
    setMenuAnchor(null);
  };

  const togglePinned = () => {
    if (!menuItem) return;
    setChats(prev => prev.map(c => c.id === menuItem.id ? { ...c, pinned: !c.pinned } : c));
    closeMenu();
  };

  const toggleMuted = () => {
    if (!menuItem) return;
    setChats(prev => prev.map(c => c.id === menuItem.id ? { ...c, muted: !c.muted } : c));
    closeMenu();
  };

  const markRead = () => {
    if (!menuItem) return;
    setChats(prev => prev.map(c => c.id === menuItem.id ? { ...c, unread: 0 } : c));
    closeMenu();
  };

  const deleteChat = () => {
    if (!menuItem) return;
    setChats(prev => prev.filter(c => c.id !== menuItem.id));
    closeMenu();
  };

  const blockUser = () => {
    if (!menuItem) return;
    setChats(prev => prev.map(c => c.id === menuItem.id ? { ...c, blocked: true } : c));
    closeMenu();
  };

  const openChat = () => {
    if (!menuItem) return;
    closeMenu();
    if (menuItem.type === 'call') {
      navigation.navigate('Call', { contact: menuItem });
      return;
    }
    navigation.navigate('ChatDetail', { contact: menuItem });
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Ambient Orbs */}
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      {/* Header */}
      <Animated.View style={[s.header, {
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({
          inputRange: [0, 1], outputRange: [-20, 0],
        })}],
      }]}>
        {!searchOpen ? (
          <>
            <View>
              <Text style={s.appName}>GUP-SHUP</Text>
              <Text style={s.tagline}>Private · Encrypted · Silent</Text>
            </View>
            <View style={s.headerActions}>
              <MicroTap style={s.iconBtn} onPress={() => setSearchOpen(true)} accessibilityRole="button" accessibilityLabel="Search">
                <MaterialCommunityIcons name="magnify" size={22} color={Colors.textPrimary} />
              </MicroTap>
              <MicroTap style={s.iconBtn} onPress={() => navigation.navigate('Settings')} accessibilityRole="button" accessibilityLabel="Settings">
                <MaterialCommunityIcons name="cog" size={22} color={Colors.textPrimary} />
              </MicroTap>
            </View>
          </>
        ) : (
          <View style={s.searchBar}>
            <TextInput
              autoFocus
              placeholder="Search..."
              placeholderTextColor={Colors.textTertiary}
              style={s.searchInput}
              value={search}
              onChangeText={setSearch}
            />
            <MicroTap onPress={() => { setSearchOpen(false); setSearch(''); }} accessibilityRole="button" accessibilityLabel="Cancel search">
              <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>Cancel</Text>
            </MicroTap>
          </View>
        )}
      </Animated.View>

      {/* Tabs */}
      <View style={s.tabs}>
        {TABS.map((t, i) => (
          <MicroTap key={i} style={s.tab} onPress={() => switchTab(i)} pressedScale={0.99}>
            <Text style={[s.tabText, activeTab === i && s.tabTextActive]}>{t}</Text>
          </MicroTap>
        ))}
        <Animated.View style={[s.tabLine, {
          width: TAB_W,
          transform: [{ translateX: tabLinePos }],
        }]} />
      </View>

      {/* List */}
      <View style={{ flex: 1 }} {...panResponder.panHandlers}>
        <FlatList
          data={tabData}
          keyExtractor={i => i.id}
          renderItem={({ item, index }) => {
            if (activeTab === 2) return <VaultRow item={item} index={index} navigation={navigation} />;
            return <ChatRow item={item} index={index} navigation={navigation} onLongPress={openMenu} />;
          }}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={s.sep} />}
        />
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={closeMenu}>
        <View style={s.menuOverlay}>
          <TouchableOpacity activeOpacity={1} style={s.menuBackdrop} onPress={closeMenu} />
          {!!menuAnchor && (
            <View style={[s.popover, { top: Math.max(8, menuAnchor.y - 6), left: 20, right: 20 }]}>
              <View style={s.popoverHeader}>
                <View style={s.menuAvatar}>
                  {menuItem?.avatarUrl ? (
                    <Image source={{ uri: menuItem.avatarUrl }} style={s.menuAvatarImg} />
                  ) : (
                    <MaterialCommunityIcons name={menuItem?.avatarIcon ?? 'account'} size={18} color={Colors.textPrimary} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.menuTitle} numberOfLines={1}>{menuItem?.name ?? ''}</Text>
                  <Text style={s.menuSub} numberOfLines={1}>{menuItem?.type === 'call' ? 'Call' : 'Chat'}</Text>
                </View>
              </View>

              <View style={s.popoverGrid}>
                <MicroTap style={s.popBtn} onPress={openChat} pressedScale={0.99}>
                  <MaterialCommunityIcons name="open-in-new" size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>Open</Text>
                </MicroTap>
                <MicroTap style={s.popBtn} onPress={markRead} pressedScale={0.99}>
                  <MaterialCommunityIcons name="check" size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>Read</Text>
                </MicroTap>
                <MicroTap style={s.popBtn} onPress={togglePinned} pressedScale={0.99}>
                  <MaterialCommunityIcons name={menuItem?.pinned ? 'pin-off-outline' : 'pin-outline'} size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>{menuItem?.pinned ? 'Unpin' : 'Pin'}</Text>
                </MicroTap>
                <MicroTap style={s.popBtn} onPress={toggleMuted} pressedScale={0.99}>
                  <MaterialCommunityIcons name={menuItem?.muted ? 'volume-high' : 'volume-mute'} size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>{menuItem?.muted ? 'Unmute' : 'Mute'}</Text>
                </MicroTap>
                <MicroTap style={s.popBtn} onPress={blockUser} pressedScale={0.99}>
                  <MaterialCommunityIcons name="account-cancel-outline" size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>Block</Text>
                </MicroTap>
                <MicroTap style={s.popBtn} onPress={deleteChat} pressedScale={0.99}>
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={Colors.textPrimary} />
                  <Text style={s.popBtnText}>Delete</Text>
                </MicroTap>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* FAB */}
      <MicroTap style={s.fab} onPress={() => navigation.navigate('ContactList')} pressedScale={0.97}>
        <MaterialCommunityIcons name="account-plus" size={26} color={Colors.textDark} />
      </MicroTap>
    </SafeAreaView>
  );
}

// ── Chat Row ──────────────────────────────────────
function ChatRow({ item, index, navigation, onLongPress }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const rowRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 100, friction: 8, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={s.chatRow}
        activeOpacity={0.7}
        ref={rowRef}
        onLongPress={() => {
          rowRef.current?.measureInWindow?.((x, y, w, h) => {
            onLongPress?.(item, { x, y, w, h });
          });
        }}
        delayLongPress={220}
        onPress={() => {
          if (item.type === 'call') {
            navigation.navigate('Call', { contact: item });
            return;
          }
          navigation.navigate('ChatDetail', { contact: item });
        }}
      >
        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            {item.avatarUrl ? (
              <Image source={{ uri: item.avatarUrl }} style={s.avatarImg} />
            ) : (
              <MaterialCommunityIcons name={item.avatarIcon ?? 'account'} size={26} color={Colors.textPrimary} />
            )}
          </View>
          {item.online && <View style={s.onlineDot} />}
        </View>

        {/* Content */}
        <View style={s.chatInfo}>
          <View style={s.chatMeta}>
            <Text style={s.chatName}>{item.name}</Text>
            <Text style={s.chatTime}>{item.time}</Text>
          </View>
          <View style={s.chatMeta}>
            <Text style={s.chatPreview} numberOfLines={1}>{item.msg}</Text>
            {item.unread > 0 && (
              <View style={s.badge}>
                <Text style={s.badgeText}>{item.unread}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function VaultRow({ item, index, navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 100, friction: 8, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={s.vaultRow}
        activeOpacity={0.7}
        onPress={() => navigation.navigate(item.screen)}
      >
        <View style={s.avatarWrap}>
          <View style={s.avatar}>
            <MaterialCommunityIcons name={item.icon} size={22} color={Colors.textPrimary} />
          </View>
        </View>
        <View style={s.chatInfo}>
          <View style={s.chatMeta}>
            <Text style={s.chatName}>{item.label}</Text>
            <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.textTertiary} />
          </View>
          <Text style={s.chatPreview} numberOfLines={1}>{item.sub}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: Colors.dark.background,
  },
  orb1: { top: -100, left: -80, backgroundColor: Colors.orbs.purple },
  orb2: { top: 200,  right: -60, backgroundColor: Colors.orbs.teal },
  orb: {
    position: 'absolute', width: 280, height: 280, borderRadius: 140,
  },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14,
  },
  appName: {
    fontSize: 28, fontWeight: '900', color: Colors.textPrimary,
    letterSpacing: 6,
  },
  tagline: {
    fontSize: 10, color: Colors.textTertiary,
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 5,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    gap: 12,
  },
  searchInput: {
    flex: 1, color: Colors.textPrimary, fontSize: 15,
  },
  tabs: {
    flexDirection: 'row', marginHorizontal: 20,
    borderBottomWidth: 0.5, borderBottomColor: Colors.glass.border,
    marginBottom: 8, position: 'relative',
  },
  tab: { width: TAB_W, paddingVertical: 12, alignItems: 'center' },
  tabText: { color: Colors.textTertiary, fontSize: 14, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '700' },
  tabLine: {
    position: 'absolute', bottom: 0, height: 2,
    backgroundColor: Colors.textPrimary, borderRadius: 2,
  },
  list: { paddingHorizontal: 20, paddingBottom: 110, paddingTop: 6 },
  sep: { height: 1, backgroundColor: Colors.glass.border, marginLeft: 86 },
  chatRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, gap: 14,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: Colors.glass.bgStrong,
    borderWidth: 0.5, borderColor: Colors.glass.borderStrong,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: Colors.textPrimary,
    borderWidth: 2, borderColor: Colors.dark.background,
  },
  chatInfo: { flex: 1 },
  chatMeta: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 3,
  },
  chatName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  chatTime: { fontSize: 12, color: Colors.textTertiary },
  chatPreview: {
    fontSize: 14, color: Colors.textSecondary, flex: 1,
  },
  badge: {
    backgroundColor: Colors.textPrimary,
    borderRadius: 11, minWidth: 22, height: 22,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { color: Colors.textDark, fontSize: 11, fontWeight: '700' },
  vaultRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, gap: 14,
  },
  fab: {
    position: 'absolute', bottom: 32, right: 24,
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 10 }, shadowRadius: 18,
    elevation: 10,
  },
  menuOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.78)' },
  menuBackdrop: { flex: 1 },
  menuSheet: {
    backgroundColor: Colors.glass.bg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 18,
  },
  menuHeader: { paddingBottom: 10 },
  menuTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceVariant,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuAvatarImg: { width: '100%', height: '100%' },
  menuTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '800' },
  menuSub: { color: Colors.textTertiary, fontSize: 12, marginTop: 2 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    marginTop: 8,
  },
  menuItemText: { color: Colors.textPrimary, fontSize: 14, fontWeight: '600' },
  menuDivider: { height: 1, backgroundColor: Colors.glass.border, marginTop: 12 },
  popover: {
    position: 'absolute',
    backgroundColor: Colors.dark.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.65,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 30,
    elevation: 18,
  },
  popoverHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10 },
  popoverGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  popBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.dark.surfaceVariant,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    minWidth: '30%',
  },
  popBtnText: { color: Colors.textPrimary, fontSize: 12, fontWeight: '700' },
});
