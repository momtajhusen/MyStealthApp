import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TextInput, FlatList, Image, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { MicroTap, useFadeSlideIn } from '../../components/MicroMotion';

export default function ContactListScreen() {
  const navigation = useNavigation();
  const enterStyle = useFadeSlideIn({ distance: 8, duration: 220 });
  const avatarFor = (n) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(n)}&background=111111&color=ffffff&size=128&rounded=true&bold=true`;

  const [name, setName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [items, setItems] = useState([
    { id: '1', name: 'Alpha', detail: '+1 202 555 0142', avatarUrl: avatarFor('Alpha') },
    { id: '2', name: 'Raven', detail: 'raven@ghostmail.local', avatarUrl: avatarFor('Raven') },
    { id: '3', name: 'Nova', detail: '+91 98765 43210', avatarUrl: avatarFor('Nova') },
  ]);

  const canAdd = useMemo(() => {
    const n = name.trim();
    const v = contactValue.trim();
    return n.length >= 2 && v.length >= 3;
  }, [name, contactValue]);

  const addContact = () => {
    if (!canAdd) return;
    const n = name.trim();
    const next = {
      id: String(Date.now()),
      name: n,
      detail: contactValue.trim(),
      avatarUrl: avatarFor(n),
    };
    setItems(prev => [next, ...prev]);
    setName('');
    setContactValue('');
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={[s.orb, s.orb1]} />
      <View style={[s.orb, s.orb2]} />
      <Animated.View style={[{ flex: 1 }, enterStyle]}>
      <View style={s.header}>
        <MicroTap style={s.backBtn} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Back">
          <MaterialCommunityIcons name="chevron-left" size={26} color={Colors.textPrimary} />
        </MicroTap>
        <Text style={s.title}>Add Contact</Text>
        <MicroTap
          onPress={addContact}
          style={[s.addIconBtn, !canAdd && { opacity: 0.35 }]}
          disabled={!canAdd}
          accessibilityRole="button"
          accessibilityLabel="Add contact"
        >
          <MaterialCommunityIcons name="account-plus" size={22} color={Colors.textPrimary} />
        </MicroTap>
      </View>

      <View style={s.card}>
        <Text style={s.subtitle}>New Contact</Text>
        <Text style={s.hint}>Add a phone number or email</Text>

        <View style={s.form}>
          <View style={s.inputRow}>
            <MaterialCommunityIcons name="account" size={18} color={Colors.textTertiary} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Name"
              placeholderTextColor={Colors.textTertiary}
              style={s.input}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          <View style={s.inputRow}>
            <MaterialCommunityIcons name="at" size={18} color={Colors.textTertiary} />
            <TextInput
              value={contactValue}
              onChangeText={setContactValue}
              placeholder="Phone or Email"
              placeholderTextColor={Colors.textTertiary}
              style={s.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="default"
              returnKeyType="done"
              onSubmitEditing={addContact}
            />
          </View>

          <MicroTap
            style={[s.addBtn, !canAdd && { opacity: 0.35 }]}
            onPress={addContact}
            disabled={!canAdd}
            pressedScale={0.985}
            accessibilityRole="button"
            accessibilityLabel="Add"
          >
            <MaterialCommunityIcons name="account-plus" size={18} color={Colors.textDark} />
            <Text style={s.addBtnText}>Add</Text>
          </MicroTap>
        </View>
      </View>

      <Text style={s.sectionTitle}>SAVED CONTACTS</Text>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <MicroTap
            style={s.row}
            pressedScale={0.99}
            onPress={() => navigation.navigate('ChatDetail', {
              contact: {
                id: item.id,
                name: item.name,
                avatarUrl: item.avatarUrl,
                online: false,
                type: 'chat',
              },
            })}
            accessibilityRole="button"
            accessibilityLabel="Open chat"
          >
            <View style={s.avatar}>
              <Image source={{ uri: item.avatarUrl }} style={s.avatarImg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.rowName}>{item.name}</Text>
              <Text style={s.rowDetail} numberOfLines={1}>{item.detail}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
          </MicroTap>
        )}
      />
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 18,
  },
  orb: { position: 'absolute', width: 280, height: 280, borderRadius: 140 },
  orb1: { top: -100, left: -90, backgroundColor: Colors.orbs.purple },
  orb2: { bottom: 120, right: -100, backgroundColor: Colors.orbs.teal },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  addIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  title: { color: Colors.textPrimary, fontSize: 18, fontWeight: '700' },
  card: {
    backgroundColor: Colors.glass.bg,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: Colors.glass.borderStrong,
    padding: 18,
  },
  subtitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: '600' },
  hint: { marginTop: 6, color: Colors.textTertiary, fontSize: 12 },
  form: { marginTop: 14, gap: 10 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.glass.bgMedium,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 14,
    padding: 0,
  },
  addBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  addBtnText: { color: Colors.textDark, fontSize: 14, fontWeight: '700' },
  sectionTitle: {
    marginTop: 14,
    marginBottom: 10,
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginLeft: 2,
  },
  list: { paddingBottom: 24, gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: Colors.glass.bg,
    borderWidth: 0.5,
    borderColor: Colors.glass.border,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: Colors.glass.borderStrong,
    backgroundColor: Colors.glass.bgStrong,
  },
  avatarImg: { width: '100%', height: '100%' },
  rowName: { color: Colors.textPrimary, fontSize: 15, fontWeight: '700' },
  rowDetail: { marginTop: 2, color: Colors.textSecondary, fontSize: 13 },
});
