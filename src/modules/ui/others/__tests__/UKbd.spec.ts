import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UKbd from '../UKbd.vue';

describe('UKbd', () => {
  it('renders key combination using semantic <kbd> elements', () => {
    const wrapper = mount(UKbd, {
      props: { keys: ['Ctrl', 'K'], size: 'sm' },
    });
    const keys = wrapper.findAll('kbd');
    expect(keys).toHaveLength(2);
    expect(keys[0].text()).toBe('Ctrl');
    expect(keys[1].text()).toBe('K');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UKbd, { slots: { default: 'Enter' } });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
