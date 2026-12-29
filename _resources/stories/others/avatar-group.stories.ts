import type { Meta, StoryObj } from '@storybook/vue3';
import { UAvatarGroup } from '@/modules/ui/others';

const meta: Meta<typeof UAvatarGroup> = {
  title: 'Others/AvatarGroup',
  component: UAvatarGroup,
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    shape: { control: 'select', options: ['circle', 'square'] },
  },
  args: {
    max: 3,
    size: 'md',
    shape: 'circle',
    items: [
      { id: 1, name: 'Ada Lovelace', status: 'online' },
      { id: 2, name: 'Grace Hopper' },
      { id: 3, name: 'Alan Turing' },
      { id: 4, name: 'Margaret Hamilton' },
      { id: 5, name: 'Barbara Liskov' },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof UAvatarGroup>;

export const Default: Story = {};
