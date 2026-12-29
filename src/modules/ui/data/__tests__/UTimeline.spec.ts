import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UTimeline from '../UTimeline.vue';

describe('UTimeline', () => {
  const items = [
    { id: 1, title: 'Created', timestamp: '09:00', status: 'success' as const },
    { id: 2, title: 'Reviewed', timestamp: '10:30', description: 'Approved.', status: 'active' as const },
  ];

  it('renders ordered timeline items with timestamps and descriptions', () => {
    const wrapper = mount(UTimeline, { props: { items } });
    expect(wrapper.element.tagName).toBe('OL');
    expect(wrapper.findAll('li')).toHaveLength(2);
    expect(wrapper.text()).toContain('Approved.');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UTimeline, { props: { items, ariaLabel: 'Activity log' } });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
