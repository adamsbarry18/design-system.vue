import type { Meta, StoryObj } from '@storybook/vue3';
import { ref } from 'vue';
import { UChip } from '@/modules/ui/others';

const meta: Meta<typeof UChip> = {
  title: 'Others/Chip',
  component: UChip,
  argTypes: {
    variant: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  args: {
    label: 'Vue 3',
    variant: 'primary',
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof UChip>;

export const Default: Story = {};

export const Interactive: Story = {
  render: () => ({
    components: { UChip },
    setup() {
      const active = ref(true);
      return { active };
    },
    template: `
      <div class="story-row">
        <u-chip label="Selectable" clickable selectable v-model:selected="active" />
        <u-chip label="Removable" variant="success" removable />
        <u-chip label="Warning" variant="warning" />
        <u-chip label="Error" variant="error" />
      </div>
    `,
  }),
};
