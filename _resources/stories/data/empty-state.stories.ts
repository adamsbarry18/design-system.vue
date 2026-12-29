import type { Meta, StoryObj } from '@storybook/vue3';
import { UEmptyState } from '@/modules/ui/data';
import { UButton } from '@/modules/ui/basic';
import { IconEmpty } from '@/modules/ui/icons';

const meta: Meta<typeof UEmptyState> = {
  title: 'Data/EmptyState',
  component: UEmptyState,
  args: {
    title: 'No results found',
    description: 'Try adjusting your search or filter criteria to find what you are looking for.',
    compact: false,
  },
  render: (args) => ({
    components: { UEmptyState },
    setup() {
      return { args, IconEmpty };
    },
    template: `<u-empty-state v-bind="args" :icon="IconEmpty" />`,
  }),
};

export default meta;
type Story = StoryObj<typeof UEmptyState>;

export const Default: Story = {};

export const WithActions: Story = {
  render: (args) => ({
    components: { UEmptyState, UButton },
    setup() {
      return { args, IconEmpty };
    },
    template: `
      <u-empty-state v-bind="args" :icon="IconEmpty">
        <template #actions>
          <u-button type="secondary">Reset filters</u-button>
          <u-button type="primary">Create item</u-button>
        </template>
      </u-empty-state>
    `,
  }),
};

export const Compact: Story = {
  args: {
    compact: true,
    title: 'Nothing here yet',
    description: 'Add your first item to get started.',
  },
};
