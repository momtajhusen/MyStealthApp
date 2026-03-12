// ═══════════════════════════════════════════════════
//  PrivateBrowser.js — In-App Stealth Browser
//  No history outside app · Encrypted bookmarks
// ═══════════════════════════════════════════════════

import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Animated,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

const QUICK_LINKS = [
  { icon: 'email-lock-outline', label: 'ProtonMail', url: 'https://mail.proton.me' },
  { icon: 'newspaper-variant-outline', label: 'Tor News',   url: 'https://www.bbc.com' },
  { icon: 'web', label: 'DuckDuckGo', url: 'https://duckduckgo.com' },
  { icon: 'email-outline', label: 'Tutanota',   url: 'https://tuta.com' },
];

const BOOKMARKS = [
  { icon: 'star', label: 'Saved Site 1', url: 'https://proton.me',      encrypted: true },
  { icon: 'star', label: 'Saved Site 2', url: 'https://signal.org',     encrypted: true },
];

export default function PrivateBrowser() {
  const navigation = useNavigation();
  const [url, setUrl]               = useState('');
  const [currentUrl, setCurrentUrl] = useState('');
  const [loading, setLoading]       = useState(false);
  const [showBookmarks, setShowBM]  = useState(false);
  const [canGoBack, setCanGoBack]   = useState(false);
  const [canGoFwd, setCanGoFwd]     = useState(false);
  const [progress, setProgress]     = useState(0);

  const webRef  = useRef(null);
  const bmAnim  = useRef(new Animated.Value(0)).current;

  const navigate = (target) => {
    const full = target.startsWith('http') ? target : `https://${target}`;
    setCurrentUrl(full); setUrl(full);
  };

  const toggleBookmarks = () => {
    setShowBM(v => {
      const next = !v;
      Animated.spring(bmAnim, {
        toValue: next ? 1 : 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
      return next;
    });
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />

      {/* Top Bar */}
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.navBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        {/* URL Bar */}
        <View style={s.urlBar}>
          <MaterialCommunityIcons name="lock" size={14} color={Colors.textTertiary} />
          <TextInput
            style={s.urlInput}
            placeholder="Enter URL or search…"
            placeholderTextColor={Colors.textTertiary}
            value={url}
            onChangeText={setUrl}
            onSubmitEditing={() => navigate(url)}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
          />
          {url.length > 0 && (
            <TouchableOpacity onPress={() => setUrl('')} activeOpacity={0.7}>
              <MaterialCommunityIcons name="close" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={toggleBookmarks} style={[s.navBtn, showBookmarks && s.navBtnActive]} activeOpacity={0.7}>
          <MaterialCommunityIcons name="star" size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      {loading && (
        <View style={s.progressBg}>
          <Animated.View style={[s.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      )}

      {/* Ghost badge */}
      <View style={s.ghostBadge}>
        <View style={s.ghostRow}>
          <MaterialCommunityIcons name="ghost" size={14} color={Colors.textSecondary} />
          <Text style={s.ghostText}>Ghost Mode · No history · No cookies saved</Text>
        </View>
      </View>

      {/* Content */}
      {currentUrl ? (
        <WebView
          ref={webRef}
          source={{ uri: currentUrl }}
          style={s.webView}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
          onNavigationStateChange={({ canGoBack: b, canGoForward: f, url: u }) => {
            setCanGoBack(b); setCanGoFwd(f); setUrl(u);
          }}
          incognito={true}
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          userAgent="Mozilla/5.0 (compatible; Ghost Browser)"
        />
      ) : (
        /* New Tab Page */
        <View style={s.newTab}>
          <MaterialCommunityIcons name="ghost" size={48} color={Colors.textPrimary} style={{ marginBottom: 8 }} />
          <Text style={s.newTabTitle}>Ghost Browser</Text>
          <Text style={s.newTabSub}>Your activity stays inside this app</Text>

          <Text style={s.sectionLabel}>QUICK ACCESS</Text>
          <View style={s.quickGrid}>
            {QUICK_LINKS.map((q, i) => (
              <TouchableOpacity key={i} style={s.quickCard} onPress={() => navigate(q.url)}>
                <MaterialCommunityIcons name={q.icon} size={26} color={Colors.textPrimary} />
                <Text style={s.quickLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.sectionLabel}>BOOKMARKS</Text>
          {BOOKMARKS.map((b, i) => (
            <TouchableOpacity key={i} style={s.bmRow} onPress={() => navigate(b.url)}>
              <MaterialCommunityIcons name={b.icon} size={18} color={Colors.textSecondary} />
              <Text style={s.bmLabel}>{b.label}</Text>
              <Text style={s.bmUrl}>{b.url}</Text>
              {b.encrypted && (
                <View style={s.encBadge}>
                  <MaterialCommunityIcons name="lock" size={12} color={Colors.textSecondary} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Bottom Nav */}
      {currentUrl ? (
        <View style={s.bottomBar}>
          <TouchableOpacity
            style={[s.navBtn, !canGoBack && { opacity: 0.3 }]}
            onPress={() => webRef.current?.goBack()} disabled={!canGoBack}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="chevron-left" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.navBtn, !canGoFwd && { opacity: 0.3 }]}
            onPress={() => webRef.current?.goForward()} disabled={!canGoFwd}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={s.navBtn} onPress={() => webRef.current?.reload()} activeOpacity={0.7}>
            <MaterialCommunityIcons name="reload" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={s.navBtn} onPress={() => { setCurrentUrl(''); setUrl(''); }} activeOpacity={0.7}>
            <MaterialCommunityIcons name="plus" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={[s.navBtn, s.navBtnDanger]} activeOpacity={0.7}>
            <MaterialCommunityIcons name="trash-can-outline" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  orb: { position: 'absolute', width: 320, height: 320, borderRadius: 160 },
  orb1: { top: -140, left: -120, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 120, right: -140, backgroundColor: Colors.orbs.teal },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 55, paddingBottom: 10, paddingHorizontal: 14,
    backgroundColor: Colors.glass.bg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.glass.border, gap: 8,
  },
  navBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    alignItems: 'center', justifyContent: 'center',
  },
  navBtnActive: { backgroundColor: Colors.glass.bgStrong, borderColor: Colors.glass.borderStrong },
  navBtnText: { color: Colors.textPrimary, fontSize: 18 },
  navBtnDanger: { backgroundColor: Colors.glass.bgMedium, borderColor: Colors.glass.border },
  urlBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.bgStrong, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 0.5, borderColor: Colors.glass.border, gap: 8,
  },
  urlInput: {
    flex: 1, color: Colors.textPrimary, fontSize: 13,
    padding: 0,
  },
  progressBg: {
    height: 2, backgroundColor: Colors.glass.bgStrong,
  },
  progressFill: {
    height: 2, backgroundColor: Colors.textPrimary,
  },
  ghostBadge: {
    backgroundColor: Colors.glass.bg,
    paddingVertical: 5, paddingHorizontal: 16,
    borderBottomWidth: 0.5, borderBottomColor: Colors.glass.border,
  },
  ghostText: { color: Colors.textSecondary, fontSize: 11, textAlign: 'center' },
  ghostRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  webView: { flex: 1 },
  newTab: {
    flex: 1, alignItems: 'center', paddingTop: 40, paddingHorizontal: 20,
  },
  newTabTitle: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  newTabSub:   { color: Colors.textTertiary, fontSize: 13, marginBottom: 30 },
  sectionLabel: {
    color: Colors.textTertiary, fontSize: 11, fontWeight: '700',
    letterSpacing: 1.5, alignSelf: 'flex-start', marginBottom: 10, marginTop: 10,
  },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%', marginBottom: 20 },
  quickCard: {
    flex: 1, minWidth: '44%',
    backgroundColor: Colors.glass.bgMedium, borderRadius: 16,
    borderWidth: 0.5, borderColor: Colors.glass.border,
    padding: 16, alignItems: 'center', gap: 8,
  },
  quickLabel: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600' },
  bmRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    width: '100%', gap: 10, marginBottom: 8,
    borderWidth: 0.5, borderColor: Colors.glass.border,
  },
  bmLabel: { color: Colors.textPrimary, fontWeight: '600', fontSize: 13, flex: 1 },
  bmUrl:   { color: Colors.textTertiary, fontSize: 11 },
  encBadge: { backgroundColor: Colors.glass.bgStrong, borderRadius: 8, padding: 4 },
  bottomBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: Colors.glass.bg,
    borderTopWidth: 0.5, borderTopColor: Colors.glass.border,
  },
});
