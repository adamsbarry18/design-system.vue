import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UChip from '../UChip.vue';

describe('UChip', () => {
  it('toggles selection and emits remove event', async () => {
    const wrapper = mount(UChip, {
      props: {
        label: 'TypeScript',
        clickable: true,
        selectable: true,
        selected: false,
        removable: true,
      },
    });
    const trigger = wrapper.get('.u-chip__trigger');
    expect(trigger.attributes('aria-pressed')).toBe('false');
    await trigger.trigger('click');
    expect(wrapper.emitted('update:selected')?.[0]).toEqual([true]);

    await wrapper.get('.u-chip__remove').trigger('click');
    expect(wrapper.emitted('remove')).toHaveLength(1);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UChip, {
      props: { label: 'Vue 3', variant: 'primary', clickable: true, selectable: true, removable: true },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
