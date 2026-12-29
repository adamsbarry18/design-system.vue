import { describe, expect, it, vi } from 'vitest';
import { createStorageService } from '../StorageService';
import type { StorageAdapter } from '../StorageService';

function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('createStorageService', () => {
  it('prefixes keys to avoid collisions in host applications', () => {
    const adapter = createMemoryStorage();
    const service = createStorageService({ prefix: 'ds:', storage: adapter });

    service.setLanguage('fr');
    expect(adapter.getItem('ds:language')).toBe('fr');
    expect(adapter.getItem('language')).toBeNull();
    expect(service.getLanguage()).toBe('fr');

    service.removeLanguage();
    expect(service.getLanguage()).toBeNull();
  });

  it('removes corrupted JSON entries and returns null', () => {
    const adapter = createMemoryStorage();
    const service = createStorageService({ prefix: 'ds:', storage: adapter });

    adapter.setItem('ds:column-visibility', '{invalid-json');
    expect(service.getColumnVisibility()).toBeNull();
    expect(adapter.getItem('ds:column-visibility')).toBeNull();
  });

  it('fails gracefully when storage throws (e.g. sandboxed iframe or quota exceeded)', () => {
    const throwingAdapter: StorageAdapter = {
      getItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError');
      }),
      removeItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
    };
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const service = createStorageService({ prefix: 'ds:', storage: throwingAdapter });

    expect(service.getItem('foo')).toBeNull();
    expect(() => service.setItem('foo', 'bar')).not.toThrow();
    expect(() => service.removeItem('foo')).not.toThrow();
    expect(service.getJsonItem('foo')).toBeNull();
    warnSpy.mockRestore();
  });

  it('works with null storage (SSR)', () => {
    const service = createStorageService({ storage: null });
    expect(service.getItem('any')).toBeNull();
    expect(() => service.setItem('any', 'value')).not.toThrow();
    expect(() => service.removeItem('any')).not.toThrow();
  });
});
