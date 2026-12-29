import { expect, vi } from 'vitest';
import { config } from '@vue/test-utils';
// vitest-axe@0.1.0 publishes matchers.d.ts as `export type *`, so import the runtime module.
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import { dsD, dsN, dsT, dsTe } from './src/lib/i18n';

// Explicitly register vitest-axe matcher (vitest-axe@0.1.0 dist/extend-expect.js is empty).
expect.extend({ toHaveNoViolations });

// jsdom does not implement window.matchMedia (used by useTheme).
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// Silence jsdom "Not implemented: HTMLCanvasElement.prototype.getContext" noise from axe-core.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => null
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
}

// Provide lightweight global i18n helpers for component tests without vue-i18n.
config.global.mocks = {
  $t: dsT,
  $te: dsTe,
  $d: dsD,
  $n: dsN,
};
