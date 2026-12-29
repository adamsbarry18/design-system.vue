import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UEmptyState from '../UEmptyState.vue';

describe('UEmptyState', () => {
  it('renders title, description, and actions slot with status role', () => {
    const wrapper = mount(UEmptyState, {
      props: {
        title: 'No results',
        description: 'Try another filter.',
      },
      slots: {
        actions: '<button type="button">Reset</button>',
      },
    });
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.get('h3').text()).toBe('No results');
    expect(wrapper.text()).toContain('Try another filter.');
    expect(wrapper.get('button').text()).toBe('Reset');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UEmptyState, {
      props: {
        title: 'Empty list',
        description: 'Create your first record.',
      },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
