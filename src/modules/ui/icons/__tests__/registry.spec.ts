import { beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import {
  clearIconRegistry,
  hasIcon,
  normalizeIconName,
  registerIcon,
  registerIcons,
  resolveIcon,
} from '../registry';

const DummyIcon = defineComponent({
  name: 'DummyIcon',
  render: () => h('path', { d: 'M0 0h10v10H0z' }),
});

describe('icons/registry', () => {
  beforeEach(() => {
    clearIconRegistry();
  });

  it('normalizes kebab-case names to PascalCase', () => {
    expect(normalizeIconName('icon-arrow-back')).toBe('IconArrowBack');
    expect(normalizeIconName('IconEdit')).toBe('IconEdit');
    expect(normalizeIconName('')).toBe('');
  });

  it('registers and resolves a single icon component', () => {
    registerIcon('icon-dummy', DummyIcon);
    expect(hasIcon('IconDummy')).toBe(true);
    expect(resolveIcon('icon-dummy')).toBe(DummyIcon);
  });

  it('registers valid components and ignores helpers or defaults', () => {
    registerIcons({
      IconDummy: DummyIcon,
      IconBase: DummyIcon,
      default: DummyIcon,
      notAnIcon: 'string-value',
    });
    expect(hasIcon('IconDummy')).toBe(true);
    expect(hasIcon('IconBase')).toBe(false);
    expect(hasIcon('default')).toBe(false);
    expect(hasIcon('notAnIcon')).toBe(false);
  });
});
