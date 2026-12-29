import type { Meta, StoryObj } from '@storybook/vue3';
import { UDivider } from '@/modules/ui/layout';

const meta: Meta<typeof UDivider> = {
  title: 'Layout/Divider',
  component: UDivider,
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: ['solid', 'dashed', 'dotted'] },
    labelPosition: { control: 'select', options: ['left', 'center', 'right'] },
  },
  args: {
    orientation: 'horizontal',
    variant: 'solid',
    labelPosition: 'center',
  },
};

export default meta;
type Story = StoryObj<typeof UDivider>;

export const Default: Story = {};

export const WithLabel: Story = {
  args: {
    label: 'OR',
    labelPosition: 'center',
  },
};

export const Variants: Story = {
  render: () => ({
    components: { UDivider },
    template: `
      <div style="width: 480px;">
        <u-divider variant="solid" label="Solid" />
        <u-divider variant="dashed" label="Dashed" label-position="left" />
        <u-divider variant="dotted" label="Dotted" label-position="right" />
        <div style="display: flex; align-items: center; height: 24px; margin-top: 16px;">
          <span>Item A</span>
          <u-divider orientation="vertical" />
          <span>Item B</span>
          <u-divider orientation="vertical" variant="dashed" />
          <span>Item C</span>
        </div>
      </div>
    `,
  }),
};
