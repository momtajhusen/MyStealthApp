// ═══════════════════════════════════════════════════
//  GHOST APP — Configuration
// ═══════════════════════════════════════════════════

export const Config = {
  // ── API ───────────────────────────────────────────
  API_BASE_URL:      'https://api.ghostapp.io/v1',
  SOCKET_URL:        'wss://socket.ghostapp.io',
  WEBRTC_STUN:       'stun:stun.ghostapp.io:3478',
  WEBRTC_TURN:       'turn:turn.ghostapp.io:3478',

  // ── Security ──────────────────────────────────────
  SECRET_CODE_MIN_LENGTH: 4,
  MAX_FAILED_ATTEMPTS:    3,
  PIN_SALT_ROUNDS:        12,
  ENCRYPTION_ALGO:        'AES-256-GCM',

  // ── Notifications ─────────────────────────────────
  FCM_SENDER_ID:     'YOUR_FCM_SENDER_ID',

  // ── Intruder ──────────────────────────────────────
  INTRUDER_PHOTO_QUALITY: 0.7,
  INTRUDER_MAX_LOGS:      50,

  // ── App Disguise ──────────────────────────────────
  DEFAULT_ICON_NAME:  'Calculator',
  DEFAULT_APP_LABEL:  'Calculator',

  // ── Vault ─────────────────────────────────────────
  VAULT_FOLDER:       '.ghost_vault',
  ENCRYPTED_EXT:      '.dat',

  // ── Timing ────────────────────────────────────────
  AUTO_LOCK_SECONDS:  30,
  MSG_SELF_DESTRUCT:  [5, 10, 30, 60, 300, 3600], // seconds

  // ── Gesture ───────────────────────────────────────
  SHAKE_THRESHOLD:    1.8,
  POCKET_THRESHOLD:   5,    // cm proximity
  POWER_TRIPLE_MS:    800,  // 3 taps within ms
};

export default Config;
