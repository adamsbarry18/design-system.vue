import type { Meta, StoryObj } from '@storybook/vue3';
import { UStat } from '@/modules/ui/data';

const meta: Meta<typeof UStat> = {
  title: 'Data/Stat',
  component: UStat,
  argTypes: {
    trend: { control: 'select', options: ['positive', 'negative', 'neutral'] },
  },
  args: {
    label: 'Active developers',
    value: '12,480',
    delta: '+14.2%',
    trend: 'positive',
    helperText: 'Compared to last 30 days',
    bordered: true,
  },
};

export default meta;
type Story = StoryObj<typeof UStat>;

export const Default: Story = {};

export const Grid: Story = {
  render: () => ({
    components: { UStat },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; width: 720px;">
        <u-stat label="Downloads" value="48.2k" delta="+18%" trend="positive" helper-text="Last 30 days" />
        <u-stat label="Open bugs" value="4" delta="-2" trend="positive" helper-text="This week" />
        <u-stat label="Bundle size" value="3.1 kB" delta="+0.2 kB" trend="negative" helper-text="Gzipped" />
      </div>
    `,
  }),
};
