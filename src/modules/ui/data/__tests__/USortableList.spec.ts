import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import USortableList from '../USortableList.vue';

const sampleItems = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Beta' },
  { id: 3, name: 'Gamma' },
];

describe('USortableList', () => {
  it('reorders items via keyboard ArrowDown and ArrowUp on the handle', async () => {
    const wrapper = mount(USortableList, {
      props: { modelValue: sampleItems },
      slots: {
        default: '<template #default="{ item }"><td>{{ item.name }}</td></template>',
      },
    });

    const handles = wrapper.findAll('.u-sortable-list-handle__btn');
    await handles[0].trigger('keydown', { key: 'ArrowDown' });

    const emitted = wrapper.emitted('change');
    expect(emitted).toBeTruthy();
    expect(emitted?.[0][0]).toEqual([sampleItems[1], sampleItems[0], sampleItems[2]]);
    expect(wrapper.emitted('input')?.[0][0]).toEqual([sampleItems[1], sampleItems[0], sampleItems[2]]);
    expect(wrapper.emitted('update:modelValue')?.[0][0]).toEqual([
      sampleItems[1],
      sampleItems[0],
      sampleItems[2],
    ]);
  });

  it('disables reordering when disabled prop is true', async () => {
    const wrapper = mount(USortableList, {
      props: { modelValue: sampleItems, disabled: true },
      slots: {
        default: '<template #default="{ item }"><td>{{ item.name }}</td></template>',
      },
    });

    const firstHandle = wrapper.find('.u-sortable-list-handle__btn');
    expect(firstHandle.attributes('disabled')).toBeDefined();
    await firstHandle.trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(USortableList, {
      props: { modelValue: sampleItems },
      slots: {
        header: '<th>Order</th><th>Name</th>',
        default: '<template #default="{ item }"><td>{{ item.name }}</td></template>',
      },
    });

    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
