import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import URadio from '../URadio.vue';

describe('URadio', () => {
  const options = [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B', info: '<img src=x onerror=alert(1)>' },
  ];

  it('renders options safely without injecting raw HTML for option.info', () => {
    const wrapper = mount(URadio, {
      props: {
        modelValue: 'a',
        options,
      },
    });
    expect(wrapper.text()).toContain('Option A');
    expect(wrapper.text()).toContain('Option B');
    // Raw HTML in option.info must never create an executable <img> element
    expect(wrapper.find('img').exists()).toBe(false);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(URadio, {
      props: {
        modelValue: 'a',
        options: [{ value: 'a', label: 'First choice' }],
      },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
