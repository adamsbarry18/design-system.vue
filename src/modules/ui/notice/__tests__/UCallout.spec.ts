import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UCallout from '../UCallout.vue';

describe('UCallout', () => {
  it('uses note role for note/tip and alert role for warning/danger', () => {
    const note = mount(UCallout, {
      props: { variant: 'note', title: 'FYI' },
      slots: { default: 'Helpful text.' },
    });
    expect(note.attributes('role')).toBe('note');

    const danger = mount(UCallout, {
      props: { variant: 'danger', title: 'Danger' },
      slots: { default: 'Critical warning.' },
    });
    expect(danger.attributes('role')).toBe('alert');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UCallout, {
      props: { variant: 'tip', title: 'Tip' },
      slots: { default: '<p>Keep imports tree-shakeable.</p>' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
