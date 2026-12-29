import type { Meta, StoryObj } from '@storybook/vue3';
import { UBreadcrumb } from '@/modules/ui/navigation';

const meta: Meta<typeof UBreadcrumb> = {
  title: 'Navigation/Breadcrumb',
  component: UBreadcrumb,
  args: {
    items: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'components', label: 'Components', href: '#components' },
      { id: 'breadcrumb', label: 'Breadcrumb' },
    ],
    separator: '/',
  },
};

export default meta;
type Story = StoryObj<typeof UBreadcrumb>;

export const Default: Story = {};

export const CustomSeparator: Story = {
  args: {
    separator: '›',
  },
};

export const ButtonItems: Story = {
  args: {
    items: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'settings', label: 'Settings' },
      { id: 'security', label: 'Security' },
    ],
  },
};
