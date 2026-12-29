import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UField from '../UField.vue';

describe('UField', () => {
  it('links label, error alert, and exposes id/describedBy slot props', () => {
    const wrapper = mount(UField, {
      props: { label: 'Username', error: 'Required field', required: true },
      slots: {
        default: `<template #default="{ id, describedBy, invalid }">
          <input :id="id" :aria-describedby="describedBy" :aria-invalid="invalid ? 'true' : undefined" />
        </template>`,
      },
    });
    const label = wrapper.get('label');
    const input = wrapper.get('input');
    expect(label.attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(wrapper.get('[role="alert"]').attributes('id'));
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UField, {
      props: { label: 'Email', helperText: 'We never share your email.' },
      slots: {
        default: `<template #default="{ id, describedBy }">
          <input :id="id" :aria-describedby="describedBy" type="email" />
        </template>`,
      },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
