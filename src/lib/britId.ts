export const BRITANNIA_DOMAIN = 'britindia.com';
const STORAGE_KEY = 'brit_ptw_verified_email_id';

let inMemoryVerifiedId = '';

export function normalizeBritanniaId(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidBritanniaId(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const email = normalizeBritanniaId(raw);
  return /^[^\s@]+@britindia\.com$/.test(email);
}

export function loadVerifiedBritanniaId(): string {
  if (isValidBritanniaId(inMemoryVerifiedId)) {
    return inMemoryVerifiedId;
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isValidBritanniaId(stored)) {
      const normalized = normalizeBritanniaId(stored!);
      inMemoryVerifiedId = normalized;
      return normalized;
    }
  } catch {
    // Ignore storage access errors
  }
  return '';
}

export function saveVerifiedBritanniaId(email: string): void {
  const normalized = normalizeBritanniaId(email);
  if (!isValidBritanniaId(normalized)) return;
  inMemoryVerifiedId = normalized;
  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage access errors
  }
}

export function clearVerifiedBritanniaId(): void {
  inMemoryVerifiedId = '';
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
