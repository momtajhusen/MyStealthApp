import * as FileSystem from 'expo-file-system/legacy';

const BASE64_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesToBase64(bytes) {
  let result = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    result += BASE64_ABC[(n >> 18) & 63];
    result += BASE64_ABC[(n >> 12) & 63];
    result += BASE64_ABC[(n >> 6) & 63];
    result += BASE64_ABC[n & 63];
  }
  if (i < bytes.length) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const n = (a << 16) | (b << 8);
    result += BASE64_ABC[(n >> 18) & 63];
    result += BASE64_ABC[(n >> 12) & 63];
    result += i + 1 < bytes.length ? BASE64_ABC[(n >> 6) & 63] : '=';
    result += '=';
  }
  return result;
}

function writeString(bytes, offset, text) {
  for (let i = 0; i < text.length; i++) bytes[offset + i] = text.charCodeAt(i) & 0xff;
}

function writeU32LE(bytes, offset, value) {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >> 8) & 0xff;
  bytes[offset + 2] = (value >> 16) & 0xff;
  bytes[offset + 3] = (value >> 24) & 0xff;
}

function writeU16LE(bytes, offset, value) {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >> 8) & 0xff;
}

function makeRingtoneWavBytes({ sampleRate = 44100, seconds = 2 } = {}) {
  const numSamples = Math.max(1, Math.floor(sampleRate * seconds));
  const numChannels = 1;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const dataSize = numSamples * numChannels * bytesPerSample;
  const totalSize = 44 + dataSize;

  const bytes = new Uint8Array(totalSize);
  writeString(bytes, 0, 'RIFF');
  writeU32LE(bytes, 4, 36 + dataSize);
  writeString(bytes, 8, 'WAVE');
  writeString(bytes, 12, 'fmt ');
  writeU32LE(bytes, 16, 16);
  writeU16LE(bytes, 20, 1);
  writeU16LE(bytes, 22, numChannels);
  writeU32LE(bytes, 24, sampleRate);
  writeU32LE(bytes, 28, sampleRate * numChannels * bytesPerSample);
  writeU16LE(bytes, 32, numChannels * bytesPerSample);
  writeU16LE(bytes, 34, bitsPerSample);
  writeString(bytes, 36, 'data');
  writeU32LE(bytes, 40, dataSize);

  const view = new DataView(bytes.buffer);
  const f1 = 440;
  const f2 = 660;
  const twoPi = Math.PI * 2;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const phase = t % 1.0;
    const on = phase < 0.72;
    const amp = on ? 0.22 : 0.0;
    const s = amp * (Math.sin(twoPi * f1 * t) + 0.6 * Math.sin(twoPi * f2 * t));
    const sample = Math.max(-1, Math.min(1, s));
    view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
  }

  return bytes;
}

export async function ensureDefaultRingtoneUri() {
  const base = FileSystem.cacheDirectory ?? FileSystem.documentDirectory ?? '';
  const uri = `${base}ringtone_default.wav`;
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) return uri;

  const wavBytes = makeRingtoneWavBytes({ seconds: 2 });
  const b64 = bytesToBase64(wavBytes);
  await FileSystem.writeAsStringAsync(uri, b64, { encoding: FileSystem.EncodingType.Base64 });
  return uri;
}

