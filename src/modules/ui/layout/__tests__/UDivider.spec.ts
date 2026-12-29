import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UDivider from '../UDivider.vue';

describe('UDivider', () => {
  it('renders semantic separator with orientation and label', () => {
    const wrapper = mount(UDivider, {
      props: { orientation: 'horizontal', variant: 'dashed', label: 'OR' },
    });
    expect(wrapper.attributes('role')).toBe('separator');
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal');
    expect(wrapper.classes()).toContain('-dashed');
    expect(wrapper.text()).toBe('OR');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UDivider, { props: { label: 'Section' } });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
