import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import USkeleton from '../USkeleton.vue';

describe('USkeleton', () => {
  it('renders multiple text lines and hides placeholders from assistive tech', () => {
    const wrapper = mount(USkeleton, {
      props: { variant: 'text', lines: 3 },
    });
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.findAll('.u-skeleton')).toHaveLength(3);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(USkeleton, {
      props: { variant: 'rounded', height: '80px' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
