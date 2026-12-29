import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UAvatar from '../UAvatar.vue';

describe('UAvatar', () => {
  it('renders initials from full name when no image is provided', () => {
    const wrapper = mount(UAvatar, {
      props: { name: 'Ada Lovelace', status: 'online', statusLabel: 'Online' },
    });
    expect(wrapper.text()).toContain('AL');
    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace');
    expect(wrapper.get('[role="status"]').attributes('aria-label')).toBe('Online');
  });

  it('falls back to initials when image fails to load', async () => {
    const wrapper = mount(UAvatar, {
      props: { src: 'https://example.com/broken.png', name: 'Grace Hopper' },
    });
    await wrapper.get('img').trigger('error');
    expect(wrapper.emitted('error')).toHaveLength(1);
    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toContain('GH');
  });

  it('emits click on keyboard activation when clickable', async () => {
    const wrapper = mount(UAvatar, {
      props: { name: 'Alan Turing', clickable: true },
    });
    await wrapper.trigger('keydown.enter');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UAvatar, {
      props: { name: 'Ada Lovelace', status: 'online', statusLabel: 'Online' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
