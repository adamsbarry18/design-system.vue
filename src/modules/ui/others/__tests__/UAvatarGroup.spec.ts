import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UAvatarGroup from '../UAvatarGroup.vue';

describe('UAvatarGroup', () => {
  const items = [
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Grace Hopper' },
    { id: 3, name: 'Alan Turing' },
    { id: 4, name: 'Margaret Hamilton' },
  ];

  it('caps visible avatars at max and displays overflow count', () => {
    const wrapper = mount(UAvatarGroup, {
      props: { items, max: 2 },
    });
    expect(wrapper.findAll('.u-avatar-group__item')).toHaveLength(2);
    expect(wrapper.get('.u-avatar-group__overflow').text()).toBe('+2');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UAvatarGroup, {
      props: { items, max: 3, ariaLabel: 'Contributors' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
