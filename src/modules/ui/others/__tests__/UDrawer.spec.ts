import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UDrawer from '../UDrawer.vue';

describe('UDrawer', () => {
  it('renders dialog semantics and closes on button click or Escape', async () => {
    const wrapper = mount(UDrawer, {
      props: { modelValue: true, title: 'Settings', teleport: false },
      slots: { default: '<p>Content</p>' },
    });

    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.text()).toContain('Settings');

    await wrapper.get('.u-drawer__close').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);

    await wrapper.get('.u-drawer-root').trigger('keydown.esc');
    expect(wrapper.emitted('close')).toHaveLength(2);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UDrawer, {
      props: { modelValue: true, title: 'Details', teleport: false },
      slots: { default: '<p>Drawer body</p>' },
    });
    const results = await axe(wrapper.get('.u-drawer-root').element);
    expect(results).toHaveNoViolations();
  });
});
