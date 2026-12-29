export const BRITANNIA_DOMAIN = 'britindia.com';
const LEGACY_STORAGE_KEY = 'brit_ptw_verified_email_id';
const ACCOUNT_STORAGE_KEY = 'brit_ptw_device_account_v1';
const UNLOCKED_SESSION_KEY = 'brit_ptw_session_unlocked';
const PBKDF2_ITERATIONS = 100000;

export const AUTHORIZED_BRITANNIA_EMAILS = new Set<string>([
  'aayushia@britindia.com',
  'abhipandey@britindia.com',
  'ajaydeewakar@britindia.com',
  'alokkumarg@britindia.com',
  'alokp@britindia.com',
  'amank@britindia.com',
  'ankusht@britindia.com',
  'arnavsingh@britindia.com',
  'arunsingh@britindia.com',
  'sharmaak@britindia.com',
  'ashishr@britindia.com',
  'atkiyabeg@britindia.com',
  'avinash@britindia.com',
  'dheersingh@britindia.com',
  'fuzailaq@britindia.com',
  'garvitjeena@britindia.com',
  'hemantsingh@britindia.com',
  'joydebguha@britindia.com',
  'karanchaube@britindia.com',
  'krishnas@britindia.com',
  'kumkuma@britindia.com',
  'lakshmisingh@britindia.com',
  'manishpal@britindia.com',
  'mdnabijaan@britindia.com',
  'mohits@britindia.com',
  'narayanj@britindia.com',
  'naveenkalyan@britindia.com',
  'navneetk1@britindia.com',
  'nidhis@britindia.com',
  'nikhileshp@britindia.com',
  'nirajgupta@britindia.com',
  'nitinsharma@britindia.com',
  'omprakashs@britindia.com',
  'padamcj@britindia.com',
  'kparveen@britindia.com',
  'pawankumar@britindia.com',
  'pawankr@britindia.com',
  'poojasharma@britindia.com',
  'prabhakars@britindia.com',
  'pradeeps2@britindia.com',
  'radhikat@britindia.com',
  'rakeshhalder@britindia.com',
  'ravisingh@britindia.com',
  'rohansingh1@britindia.com',
  'sanjayrawat@britindia.com',
  'sabyasachib@britindia.com',
  'sachinrawat@britindia.com',
  'sanjeevb@britindia.com',
  'sejalkapoor@britindia.com',
  'shalupriya@britindia.com',
  'shikhag@britindia.com',
  'subhashs@britindia.com',
  'sudhakars@britindia.com',
  'suruchik@britindia.com',
  'vikasgoel@britindia.com',
  'vinayku@britindia.com',
  'vktripathi@britindia.com',
  'vinodtiwari@britindia.com',
  'vishakhag@britindia.com',
  'vivekkr@britindia.com',
  'zainabs@britindia.com',
]);

export interface DeviceAccountRecord {
  email: string;
  salt: string;
  hash: string;
  iterations: number;
  createdAt: string;
}

let inMemoryVerifiedId = '';

export function normalizeBritanniaId(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidBritanniaId(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const email = normalizeBritanniaId(raw);
  return AUTHORIZED_BRITANNIA_EMAILS.has(email);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length === 0 || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomHex(byteLength = 16): string {
  const buf = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    throw new Error('Secure random generator is unavailable on this browser.');
  }
  return bytesToHex(buf);
}

async function derivePasswordHash(
  password: string,
  saltHex: string,
  iterations: number,
): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Secure password hashing requires HTTPS or a modern browser.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const saltBuffer = hexToBytes(saltHex);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

export function generateDevicePassword(length = 8): string {
  // Easy-to-read alphabet without confusing characters (0/O, 1/l/I)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const buf = new Uint8Array(length);
  crypto.getRandomValues(buf);
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += chars[buf[i] % chars.length];
  }
  return result;
}

export function loadLegacyBritanniaId(): string {
  try {
    const stored = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return isValidBritanniaId(stored) ? normalizeBritanniaId(stored!) : '';
  } catch {
    return '';
  }
}

export function loadSavedDeviceAccount(): DeviceAccountRecord | null {
  try {
    const raw = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeviceAccountRecord>;
    if (
      !parsed ||
      !isValidBritanniaId(parsed.email) ||
      typeof parsed.salt !== 'string' ||
      typeof parsed.hash !== 'string' ||
      typeof parsed.iterations !== 'number'
    ) {
      return null;
    }
    return {
      email: normalizeBritanniaId(parsed.email!),
      salt: parsed.salt,
      hash: parsed.hash,
      iterations: parsed.iterations,
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
    };
  } catch {
    return null;
  }
}

function markSessionUnlocked(email: string): void {
  const normalized = normalizeBritanniaId(email);
  inMemoryVerifiedId = normalized;
  try {
    window.sessionStorage.setItem(UNLOCKED_SESSION_KEY, normalized);
  } catch {
    // Ignore storage access errors
  }
}

export function getUnlockedSessionEmail(): string {
  const account = loadSavedDeviceAccount();
  if (!account) return '';
  if (isValidBritanniaId(inMemoryVerifiedId) && inMemoryVerifiedId === account.email) {
    return account.email;
  }
  try {
    const unlocked = window.sessionStorage.getItem(UNLOCKED_SESSION_KEY);
    if (unlocked && normalizeBritanniaId(unlocked) === account.email) {
      inMemoryVerifiedId = account.email;
      return account.email;
    }
  } catch {
    // Ignore storage access errors
  }
  return '';
}

export async function setupDeviceAccount(email: string, password: string): Promise<string> {
  const normalized = normalizeBritanniaId(email);
  if (!isValidBritanniaId(normalized)) {
    throw new Error('This email ID is not authorized to operate the Britannia PTW app.');
  }
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }
  const salt = randomHex(16);
  const hash = await derivePasswordHash(password, salt, PBKDF2_ITERATIONS);
  const record: DeviceAccountRecord = {
    email: normalized,
    salt,
    hash,
    iterations: PBKDF2_ITERATIONS,
    createdAt: new Date().toISOString(),
  };
  window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(record));
  window.localStorage.setItem(LEGACY_STORAGE_KEY, normalized);
  markSessionUnlocked(normalized);
  return normalized;
}

export async function verifyDevicePassword(email: string, password: string): Promise<string> {
  const account = loadSavedDeviceAccount();
  if (!account) {
    throw new Error('No device password found. Please create one.');
  }
  const normalized = normalizeBritanniaId(email);
  if (normalized !== account.email) {
    throw new Error('Incorrect @britindia.com username for this device.');
  }
  const candidateHash = await derivePasswordHash(password, account.salt, account.iterations);
  if (!constantTimeEqualHex(account.hash, candidateHash)) {
    throw new Error('Incorrect password. Please try again.');
  }
  markSessionUnlocked(account.email);
  return account.email;
}

export async function changeDevicePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const account = loadSavedDeviceAccount();
  if (!account) {
    throw new Error('No device account is set up.');
  }
  if (newPassword.length < 4) {
    throw new Error('New password must be at least 4 characters long.');
  }
  const currentHash = await derivePasswordHash(
    currentPassword,
    account.salt,
    account.iterations,
  );
  if (!constantTimeEqualHex(account.hash, currentHash)) {
    throw new Error('Current password is incorrect.');
  }
  const nextSalt = randomHex(16);
  const nextHash = await derivePasswordHash(newPassword, nextSalt, PBKDF2_ITERATIONS);
  const updated: DeviceAccountRecord = {
    ...account,
    salt: nextSalt,
    hash: nextHash,
    iterations: PBKDF2_ITERATIONS,
  };
  window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updated));
}

export function lockCurrentSession(): void {
  inMemoryVerifiedId = '';
  try {
    window.sessionStorage.removeItem(UNLOCKED_SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function resetDeviceAccount(): void {
  inMemoryVerifiedId = '';
  try {
    window.localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    window.sessionStorage.removeItem(UNLOCKED_SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
}

// Legacy compatibility exports used by permit creation & closing forms
export function loadVerifiedBritanniaId(): string {
  return getUnlockedSessionEmail() || loadLegacyBritanniaId();
}

export function saveVerifiedBritanniaId(email: string): void {
  const normalized = normalizeBritanniaId(email);
  if (!isValidBritanniaId(normalized)) return;
  inMemoryVerifiedId = normalized;
  try {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage access errors
  }
}

export function clearVerifiedBritanniaId(): void {
  lockCurrentSession();
}
