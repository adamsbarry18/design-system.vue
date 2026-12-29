import type { Meta, StoryObj } from '@storybook/vue3';
import { UCallout } from '@/modules/ui/notice';

const meta: Meta<typeof UCallout> = {
  title: 'Notice/Callout',
  component: UCallout,
  argTypes: {
    variant: { control: 'select', options: ['note', 'tip', 'warning', 'danger'] },
  },
  args: {
    variant: 'note',
    title: 'Note',
  },
};

export default meta;
type Story = StoryObj<typeof UCallout>;

export const Default: Story = {
  render: (args) => ({
    components: { UCallout },
    setup() {
      return { args };
    },
    template: `
      <u-callout v-bind="args">
        <p>Import only the subpath you need to keep your bundle lean.</p>
      </u-callout>
    `,
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { UCallout },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; width: 560px;">
        <u-callout variant="note" title="Note"><p>Helpful contextual information.</p></u-callout>
        <u-callout variant="tip" title="Tip"><p>Pass icon components directly for tree-shaking.</p></u-callout>
        <u-callout variant="warning" title="Warning"><p>This API is deprecated in v2.</p></u-callout>
        <u-callout variant="danger" title="Danger"><p>This action cannot be undone.</p></u-callout>
      </div>
    `,
  }),
};
