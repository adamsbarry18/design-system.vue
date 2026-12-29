import { describe, expect, it } from 'vitest';
import { configureDsI18n, dsD, dsN, dsT, getDsLocale, setDsLocale } from '../i18n';
import { generateId } from '../id';

describe('lib/i18n', () => {
  it('translates default EN/FR messages with interpolation and plurals', () => {
    setDsLocale('en');
    expect(getDsLocale()).toBe('en');
    expect(dsT('commons.yes')).toBe('Yes');
    expect(dsT('commons.element-count', 1)).toBe('1 selected element');
    expect(dsT('commons.element-count', 3)).toBe('3 selected elements');

    setDsLocale('fr');
    expect(dsT('commons.yes')).toBe('Oui');
    expect(dsT('commons.element-count', 1)).toBe('1 élément sélectionné');
    expect(dsT('commons.element-count', 4)).toBe('4 éléments sélectionnés');
  });

  it('allows overriding messages without vue-i18n', () => {
    configureDsI18n({
      locale: 'en',
      messages: {
        en: { 'custom.greeting': 'Hello {name}' },
      },
    });
    expect(dsT('custom.greeting', { name: 'Ada' })).toBe('Hello Ada');
  });

  it('formats dates and numbers via native Intl fallbacks', () => {
    setDsLocale('en');
    const formattedDate = dsD('2026-01-15T12:00:00Z', 'short');
    expect(formattedDate.length).toBeGreaterThan(0);
    expect(dsN(1234.5, 'number')).toContain('1');
  });
});

describe('lib/id', () => {
  it('generates unique non-empty identifiers', () => {
    const first = generateId();
    const second = generateId();
    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(first).not.toBe(second);
  });
});
