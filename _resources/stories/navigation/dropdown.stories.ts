import type { Meta, StoryObj } from '@storybook/vue3';
import { UDropdown } from '@/modules/ui/navigation';

const meta: Meta<typeof UDropdown> = {
  title: 'Navigation/Dropdown',
  component: UDropdown,
  argTypes: {
    align: { control: 'select', options: ['start', 'end'] },
  },
  args: {
    label: 'Actions',
    align: 'start',
    items: [
      { id: 'edit', label: 'Edit' },
      { id: 'duplicate', label: 'Duplicate' },
      { id: 'sep', label: '', divider: true },
      { id: 'archive', label: 'Archive', disabled: true },
      { id: 'delete', label: 'Delete', danger: true },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof UDropdown>;

export const Default: Story = {};

export const AlignEnd: Story = {
  args: {
    align: 'end',
  },
};
