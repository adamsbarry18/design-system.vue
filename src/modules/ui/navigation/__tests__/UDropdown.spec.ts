import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UDropdown from '../UDropdown.vue';

describe('UDropdown', () => {
  const items = [
    { id: 'edit', label: 'Edit' },
    { id: 'sep', label: '', divider: true },
    { id: 'delete', label: 'Delete', danger: true },
  ];

  it('opens menu, supports Escape, and emits select on item click', async () => {
    const wrapper = mount(UDropdown, {
      props: { label: 'Actions', items },
      attachTo: document.body,
    });

    const trigger = wrapper.get('button[aria-haspopup="menu"]');
    expect(trigger.attributes('aria-expanded')).toBe('false');

    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');

    await wrapper.findAll('[role="menuitem"]')[0].trigger('click');
    expect(wrapper.emitted('select')?.[0]).toEqual([items[0]]);
    expect(trigger.attributes('aria-expanded')).toBe('false');

    await trigger.trigger('keydown', { key: 'ArrowDown' });
    expect(trigger.attributes('aria-expanded')).toBe('true');

    await wrapper.trigger('keydown', { key: 'Escape' });
    expect(trigger.attributes('aria-expanded')).toBe('false');

    wrapper.unmount();
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UDropdown, {
      props: { label: 'Actions', items },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
