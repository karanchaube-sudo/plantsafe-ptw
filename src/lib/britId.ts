export const BRITANNIA_DOMAIN = 'britindia.com';
const SESSION_KEY = 'britannia_ptw_verified_id_v1';

export function normalizeBritanniaId(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidBritanniaId(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const email = normalizeBritanniaId(raw);
  return /^[^\s@]+@britindia\.com$/.test(email);
}

export function loadVerifiedBritanniaId(): string {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY) ?? '';
    return isValidBritanniaId(saved) ? normalizeBritanniaId(saved) : '';
  } catch {
    return '';
  }
}

export function saveVerifiedBritanniaId(email: string): void {
  const normalized = normalizeBritanniaId(email);
  if (!isValidBritanniaId(normalized)) return;
  try {
    sessionStorage.setItem(SESSION_KEY, normalized);
  } catch {
    // Ignore storage errors
  }
}

export function clearVerifiedBritanniaId(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
