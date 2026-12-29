import type { Meta, StoryObj } from '@storybook/vue3';
import { USpinner } from '@/modules/ui/others';

const meta: Meta<typeof USpinner> = {
  title: 'Others/Spinner',
  component: USpinner,
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
  args: {
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof USpinner>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => ({
    components: { USpinner },
    template: `
      <div class="story-row">
        <u-spinner size="xs" />
        <u-spinner size="sm" />
        <u-spinner size="md" />
        <u-spinner size="lg" />
        <u-spinner size="xl" />
      </div>
    `,
  }),
};
