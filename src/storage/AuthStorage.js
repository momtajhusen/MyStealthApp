import * as FileSystem from 'expo-file-system/legacy';

const FILE_NAME = 'auth_state.json';

const fileUri = () => {
  const base = FileSystem.documentDirectory ?? '';
  return `${base}${FILE_NAME}`;
};

const defaultState = () => ({
  registered: false,
  loggedIn: false,
  contact: null,
  profile: {
    name: '',
    avatarIcon: 'account',
    avatarUrl: '',
  },
  pins: {
    secret: '1947',
  },
  disguise: {
    appName: 'Calculator',
    appIcon: 'calculator-variant',
    recentsMask: 'white',
    notificationMode: 'system',
  },
  onboardingCompleted: false,
  createdAt: null,
  lastLoginAt: null,
});

export async function readAuthState() {
  try {
    const uri = fileUri();
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return defaultState();
    const raw = await FileSystem.readAsStringAsync(uri);
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export async function writeAuthState(next) {
  const safe = { ...defaultState(), ...(next ?? {}) };
  const uri = fileUri();
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(safe));
  return safe;
}

export async function updateAuthState(patch) {
  const prev = await readAuthState();
  return writeAuthState({ ...prev, ...(patch ?? {}) });
}

export async function markRegistered(contact) {
  const now = new Date().toISOString();
  return updateAuthState({
    registered: true,
    loggedIn: true,
    contact: contact ?? null,
    createdAt: now,
    lastLoginAt: now,
    onboardingCompleted: false,
  });
}

export async function markLoggedIn(contact) {
  const now = new Date().toISOString();
  return updateAuthState({
    registered: true,
    loggedIn: true,
    contact: contact ?? null,
    lastLoginAt: now,
  });
}

export async function markLoggedOut() {
  return updateAuthState({ loggedIn: false });
}

export async function clearAuthState() {
  try {
    const uri = fileUri();
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
  }
  return defaultState();
}
