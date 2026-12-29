import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import USpinner from '../USpinner.vue';

describe('USpinner', () => {
  it('renders accessible status role and label', () => {
    const wrapper = mount(USpinner, {
      props: { size: 'lg', label: 'Saving changes' },
    });
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.text()).toBe('Saving changes');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(USpinner, { props: { size: 'md' } });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
