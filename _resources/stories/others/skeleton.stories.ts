import type { Meta, StoryObj } from '@storybook/vue3';
import { USkeleton } from '@/modules/ui/others';

const meta: Meta<typeof USkeleton> = {
  title: 'Others/Skeleton',
  component: USkeleton,
  argTypes: {
    variant: { control: 'select', options: ['text', 'circular', 'rectangular', 'rounded'] },
  },
  args: {
    variant: 'text',
    lines: 3,
    animated: true,
  },
};

export default meta;
type Story = StoryObj<typeof USkeleton>;

export const TextLines: Story = {};

export const CardPlaceholder: Story = {
  render: () => ({
    components: { USkeleton },
    template: `
      <div style="width: 360px; display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <u-skeleton variant="circular" width="44px" height="44px" />
          <div style="flex: 1;">
            <u-skeleton variant="text" :lines="2" />
          </div>
        </div>
        <u-skeleton variant="rounded" height="140px" />
      </div>
    `,
  }),
};
