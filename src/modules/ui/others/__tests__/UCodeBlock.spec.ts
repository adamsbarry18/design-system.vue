import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UCodeBlock from '../UCodeBlock.vue';

describe('UCodeBlock', () => {
  it('renders code lines safely without HTML injection and emits copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const code = '<script>alert(1)</script>\nconst x = 1;';
    const wrapper = mount(UCodeBlock, {
      props: { code, filename: 'demo.ts', language: 'ts', showLineNumbers: true },
    });
    expect(wrapper.findAll('.u-code-block__line')).toHaveLength(2);
    expect(wrapper.find('script').exists()).toBe(false);

    await wrapper.get('.u-code-block__copy').trigger('click');
    expect(writeText).toHaveBeenCalledWith(code);
    expect(wrapper.emitted('copy')?.[0]).toEqual([code]);
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UCodeBlock, {
      props: { code: 'npm install vue', language: 'bash' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
