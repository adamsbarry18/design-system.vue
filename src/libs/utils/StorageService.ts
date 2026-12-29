import { dsLogger } from '@/lib/logger';
/**
 * Service utilitaire pour interagir avec Web Storage (localStorage par défaut)
 * de manière défensive (SSR, iframes sandboxées, navigation privée, quotas).
 */
const LANGUAGE_KEY = 'language';
const COLUMN_VISIBILITY_KEY = 'column-visibility';
const LIST_SORT_KEY = 'list-sort';

export interface StorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface StorageServiceOptions {
  /** Préfixe ajouté à toutes les clés pour éviter les collisions dans une app hôte (ex: `'ds:'`). */
  prefix?: string;
  /** Adaptateur de stockage personnalisé (utile pour les tests, SSR ou sessionStorage). */
  storage?: StorageAdapter | null;
}

function getDefaultStorage(): StorageAdapter | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function createStorageService(options: StorageServiceOptions = {}) {
  const prefix = options.prefix ?? '';
  const resolveStorage = (): StorageAdapter | null =>
    options.storage !== undefined ? options.storage : getDefaultStorage();
  const buildKey = (key: string): string => `${prefix}${key}`;

  function getItem(key: string): string | null {
    const storage = resolveStorage();
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(buildKey(key));
    } catch {
      return null;
    }
  }

  function setItem(key: string, value: string): void {
    const storage = resolveStorage();
    if (!storage) {
      return;
    }
    try {
      storage.setItem(buildKey(key), value);
    } catch (error) {
      dsLogger.warn(`Error setting item "${buildKey(key)}" in Storage:`, error);
    }
  }

  function removeItem(key: string): void {
    const storage = resolveStorage();
    if (!storage) {
      return;
    }
    try {
      storage.removeItem(buildKey(key));
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  function getJsonItem<T>(key: string): T | null {
    const item = getItem(key);
    if (!item) {
      return null;
    }
    try {
      return JSON.parse(item) as T;
    } catch {
      removeItem(key);
      return null;
    }
  }

  function setJsonItem<T>(key: string, value: T): void {
    try {
      const jsonValue = JSON.stringify(value);
      setItem(key, jsonValue);
    } catch (error) {
      dsLogger.warn(`Error stringifying object for Storage key "${buildKey(key)}":`, error);
    }
  }

  return {
    // Language Preference
    getLanguage: (): string | null => getItem(LANGUAGE_KEY),
    setLanguage: (lang: string): void => setItem(LANGUAGE_KEY, lang),
    removeLanguage: (): void => removeItem(LANGUAGE_KEY),

    // List Column Visibility (JSON)
    getColumnVisibility: <T>(): T | null => getJsonItem<T>(COLUMN_VISIBILITY_KEY),
    setColumnVisibility: <T>(visibility: T): void => setJsonItem(COLUMN_VISIBILITY_KEY, visibility),
    removeColumnVisibility: (): void => removeItem(COLUMN_VISIBILITY_KEY),

    // List Sort Settings (JSON)
    getListSort: <T>(): T | null => getJsonItem<T>(LIST_SORT_KEY),
    setListSort: <T>(sort: T): void => setJsonItem(LIST_SORT_KEY, sort),
    removeListSort: (): void => removeItem(LIST_SORT_KEY),

    // Generic methods
    getItem,
    setItem,
    removeItem,
    getJsonItem,
    setJsonItem,
  };
}

export const storageService = createStorageService();
