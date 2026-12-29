import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UStat from '../UStat.vue';

describe('UStat', () => {
  it('renders label, value, delta, and trend class', () => {
    const wrapper = mount(UStat, {
      props: {
        label: 'Downloads',
        value: '48.2k',
        delta: '+18%',
        trend: 'positive',
        helperText: 'Last 30 days',
      },
    });
    expect(wrapper.text()).toContain('Downloads');
    expect(wrapper.text()).toContain('48.2k');
    expect(wrapper.get('.u-stat__delta').classes()).toContain('-positive');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UStat, {
      props: { label: 'Latency', value: '12 ms', delta: '-3 ms', trend: 'positive' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
