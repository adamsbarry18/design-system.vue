import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UTextarea from '../UTextarea.vue';

describe('UTextarea', () => {
  it('links label, helper/error message, and emits v-model updates', async () => {
    const wrapper = mount(UTextarea, {
      props: {
        modelValue: 'Hello',
        label: 'Bio',
        error: 'Too short',
        maxlength: 100,
        showCount: true,
        required: true,
      },
    });
    const label = wrapper.get('label');
    const textarea = wrapper.get('textarea');
    expect(label.attributes('for')).toBe(textarea.attributes('id'));
    expect(textarea.attributes('aria-invalid')).toBe('true');
    expect(textarea.attributes('aria-describedby')).toBe(wrapper.get('[role="alert"]').attributes('id'));
    expect(wrapper.text()).toContain('5 / 100');

    await textarea.setValue('Updated text');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Updated text']);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UTextarea, {
      props: {
        modelValue: '',
        label: 'Comments',
        helperText: 'Optional feedback',
      },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
