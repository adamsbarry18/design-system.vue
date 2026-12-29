import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import { defineComponent, h } from 'vue';
import UButton from '../UButton.vue';

const DummyIcon = defineComponent({
  name: 'DummyIcon',
  render: () => h('path', { d: 'M0 0h10v10H0z' }),
});

describe('UButton', () => {
  it('renders slot content with native type="button" by default', () => {
    const wrapper = mount(UButton, {
      slots: { default: 'Save' },
    });
    const button = wrapper.get('button');
    expect(button.attributes('type')).toBe('button');
    expect(button.text()).toBe('Save');
  });

  it('supports loading state with aria-busy and blocks clicks', async () => {
    const wrapper = mount(UButton, {
      props: { loading: true },
      slots: { default: 'Submitting' },
    });
    const button = wrapper.get('button');
    expect(button.attributes('aria-busy')).toBe('true');
    expect(button.attributes('disabled')).toBeDefined();

    await button.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('allows click bubbling by default and respects stopPropagation prop', async () => {
    const parentHandler = vi.fn();
    const wrapper = mount(UButton, {
      slots: { default: 'Click' },
      attachTo: document.body,
    });
    document.body.addEventListener('click', parentHandler);
    await wrapper.get('button').trigger('click');
    expect(parentHandler).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ stopPropagation: true });
    await wrapper.get('button').trigger('click');
    expect(parentHandler).toHaveBeenCalledTimes(1);

    document.body.removeEventListener('click', parentHandler);
    wrapper.unmount();
  });

  it('renders a direct icon component without relying on the global registry', () => {
    const wrapper = mount(UButton, {
      props: { icon: DummyIcon },
      slots: { default: 'With Icon' },
    });
    const svg = wrapper.find('svg.icon');
    expect(svg.exists()).toBe(true);
    expect(svg.attributes('aria-hidden')).toBe('true');
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UButton, {
      props: { type: 'primary' },
      slots: { default: 'Continue' },
    });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
