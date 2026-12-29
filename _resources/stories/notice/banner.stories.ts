import type { Meta, StoryObj } from '@storybook/vue3';
import { UBanner } from '@/modules/ui/notice';

const meta: Meta<typeof UBanner> = {
  title: 'Notice/Banner',
  component: UBanner,
  argTypes: {
    variant: { control: 'select', options: ['info', 'success', 'warning', 'error'] },
  },
  args: {
    variant: 'info',
    title: 'Heads up',
    message: 'A new version of the design system is available.',
    dismissible: true,
  },
};

export default meta;
type Story = StoryObj<typeof UBanner>;

export const Info: Story = {};

export const Variants: Story = {
  render: () => ({
    components: { UBanner },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; width: 640px;">
        <u-banner variant="info" title="Info" message="Maintenance scheduled on Sunday." />
        <u-banner variant="success" title="Success" message="Your changes have been saved." />
        <u-banner variant="warning" title="Warning" message="API quota is almost reached." dismissible />
        <u-banner variant="error" title="Error" message="Unable to sync latest data." dismissible />
      </div>
    `,
  }),
};
