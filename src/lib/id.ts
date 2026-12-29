/**
 * Génère un identifiant unique sans dépendance externe (`uuid`).
 * Utilise `crypto.randomUUID()` quand disponible, avec un fallback sûr.
 */
export function generateId(prefix = 'ds'): string {
  if (typeof globalThis !== 'undefined' && typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
