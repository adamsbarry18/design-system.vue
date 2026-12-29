import type { Meta, StoryObj } from '@storybook/vue3';
import { UAvatar } from '@/modules/ui/others';

const meta: Meta<typeof UAvatar> = {
  title: 'Others/Avatar',
  component: UAvatar,
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    shape: { control: 'select', options: ['circle', 'square'] },
    status: { control: 'select', options: [undefined, 'online', 'offline', 'busy', 'away'] },
  },
  args: {
    name: 'Ada Lovelace',
    size: 'md',
    shape: 'circle',
  },
};

export default meta;
type Story = StoryObj<typeof UAvatar>;

export const Initials: Story = {};

export const WithStatus: Story = {
  args: {
    name: 'Grace Hopper',
    status: 'online',
    statusLabel: 'Online',
  },
};

export const Square: Story = {
  args: {
    name: 'Alan Turing',
    shape: 'square',
    size: 'lg',
  },
};

export const Sizes: Story = {
  render: () => ({
    components: { UAvatar },
    template: `
      <div class="story-row">
        <u-avatar name="Ada Lovelace" size="xs" />
        <u-avatar name="Ada Lovelace" size="sm" />
        <u-avatar name="Ada Lovelace" size="md" status="online" />
        <u-avatar name="Ada Lovelace" size="lg" status="busy" />
        <u-avatar name="Ada Lovelace" size="xl" status="away" />
      </div>
    `,
  }),
};
