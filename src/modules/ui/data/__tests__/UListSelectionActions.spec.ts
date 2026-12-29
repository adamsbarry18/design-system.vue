import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import { defineComponent, h } from 'vue';
import UListSelectionActions from '../UListSelectionActions.vue';

const DummyIcon = defineComponent({
  name: 'DummyIcon',
  render: () => h('path', { d: 'M0 0h10v10H0z' }),
});

describe('UListSelectionActions', () => {
  it('renders semantic checkbox, toolbar, and handles actions without filterFunc', async () => {
    const onClick = vi.fn();
    const wrapper = mount(UListSelectionActions, {
      props: {
        selection: [{ id: 1 }],
        data: [{ id: 1 }, { id: 2 }],
        paginatedData: [{ id: 1 }],
        listActions: [
          {
            id: 'export',
            label: 'Export',
            icon: DummyIcon,
            onClick,
          },
        ],
      },
    });

    const checkbox = wrapper.get('[role="checkbox"]');
    expect(checkbox.attributes('aria-checked')).toBe('true');

    const actionButton = wrapper.get('button[aria-label="Export"]');
    await actionButton.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);

    await wrapper.get('.cancel-button').trigger('click');
    expect(wrapper.emitted('clear-all')).toHaveLength(1);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UListSelectionActions, {
      props: {
        selection: [{ id: 1 }],
        data: [{ id: 1 }, { id: 2 }],
        paginatedData: [{ id: 1 }, { id: 2 }],
        listActions: [
          {
            id: 'delete',
            label: 'Delete',
            icon: DummyIcon,
            onClick: vi.fn(),
          },
        ],
      },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
