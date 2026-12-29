import type { AuditSnapshot } from '../types/security';

const STORAGE_KEY = 'psa_masked_audit_snapshots_v1';
const MAX_ENTRIES = 40;

/**
 * Persists strictly non-sensitive audit metadata (score, level, entropy, length, label, time).
 * Raw passwords are NEVER written to localStorage or any persistent store.
 */
export function loadAuditSnapshots(): AuditSnapshot[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AuditSnapshot =>
        item &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        typeof item.length === 'number' &&
        typeof item.score === 'number' &&
        typeof item.levelId === 'string' &&
        typeof item.levelLabel === 'string' &&
        typeof item.effectiveEntropyBits === 'number' &&
        typeof item.missingCount === 'number' &&
        typeof item.timestamp === 'string'
    );
  } catch {
    return [];
  }
}

export function saveAuditSnapshots(items: AuditSnapshot[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_ENTRIES))
    );
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function clearAuditSnapshots(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore gracefully
  }
}
