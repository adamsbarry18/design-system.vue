import type { Component } from 'vue';

const iconRegistry = new Map<string, Component>();

/**
 * Normalizes a kebab-case icon name (`icon-arrow-back`) to PascalCase (`IconArrowBack`).
 */
export function normalizeIconName(name: string): string {
  if (!name) return '';
  if (!name.includes('-')) return name;
  return name
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

const RESERVED_EXPORTS = new Set([
  'IconBase',
  'default',
  'registerIcon',
  'registerIcons',
  'resolveIcon',
  'hasIcon',
  'clearIconRegistry',
  'normalizeIconName',
]);

function isVueComponent(candidate: unknown): candidate is Component {
  return (
    (typeof candidate === 'object' &&
      candidate !== null &&
      ('render' in candidate || 'setup' in candidate || '__name' in candidate)) ||
    typeof candidate === 'function'
  );
}

/**
 * Registers a single icon component for string-based lookup in `IconBase`.
 */
export function registerIcon(name: string, component: Component): void {
  const key = normalizeIconName(name);
  if (key && isVueComponent(component)) {
    iconRegistry.set(key, component);
  }
}

/**
 * Registers multiple icons at once (opt-in).
 * Non-component entries (like helper functions) are safely skipped.
 */
export function registerIcons(icons: Record<string, unknown>): void {
  for (const [name, candidate] of Object.entries(icons)) {
    if (RESERVED_EXPORTS.has(name)) continue;
    if (isVueComponent(candidate)) {
      iconRegistry.set(normalizeIconName(name), candidate);
    }
  }
}

/**
 * Resolves a string icon name from the opt-in registry.
 */
export function resolveIcon(name: string): Component | undefined {
  return iconRegistry.get(normalizeIconName(name));
}

export function hasIcon(name: string): boolean {
  return iconRegistry.has(normalizeIconName(name));
}

export function clearIconRegistry(): void {
  iconRegistry.clear();
}
