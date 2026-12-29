import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UBanner from '../UBanner.vue';

describe('UBanner', () => {
  it('uses alert role for warning/error and dismisses cleanly', async () => {
    const wrapper = mount(UBanner, {
      props: {
        variant: 'error',
        title: 'Error',
        message: 'Something failed.',
        dismissible: true,
      },
    });
    expect(wrapper.attributes('role')).toBe('alert');
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('dismiss')).toHaveLength(1);
    expect(wrapper.find('.u-banner').exists()).toBe(false);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UBanner, {
      props: { variant: 'info', title: 'Notice', message: 'Scheduled update.', dismissible: true },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
