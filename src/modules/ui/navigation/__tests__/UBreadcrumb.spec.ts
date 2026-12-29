import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { runAxe as axe } from '@/test/runAxe';
import UBreadcrumb from '../UBreadcrumb.vue';

describe('UBreadcrumb', () => {
  const items = [
    { id: 'home', label: 'Home', href: '#home' },
    { id: 'docs', label: 'Docs' },
    { id: 'current', label: 'Breadcrumb' },
  ];

  it('renders semantic navigation landmark with aria-current on last item', () => {
    const wrapper = mount(UBreadcrumb, { props: { items } });
    expect(wrapper.get('nav').attributes('aria-label')).toBeTruthy();
    expect(wrapper.findAll('li')).toHaveLength(3);
    expect(wrapper.get('[aria-current="page"]').text()).toBe('Breadcrumb');
  });

  it('emits select when clicking a non-current link or button item', async () => {
    const wrapper = mount(UBreadcrumb, { props: { items } });
    await wrapper.get('button').trigger('click');
    const emitted = wrapper.emitted('select');
    expect(emitted).toHaveLength(1);
    expect(emitted?.[0]?.[0]).toMatchObject({ index: 1, item: items[1] });
  });

  it('passes axe-core accessibility checks', async () => {
    const wrapper = mount(UBreadcrumb, { props: { items } });
    const results = await axe(wrapper.element);
    expect(results).toHaveNoViolations();
  });
});
