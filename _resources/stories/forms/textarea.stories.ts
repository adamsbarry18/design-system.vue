import type { Meta, StoryObj } from '@storybook/vue3';
import { ref } from 'vue';
import { UTextarea } from '@/modules/ui/forms';

const meta: Meta<typeof UTextarea> = {
  title: 'Forms/Textarea',
  component: UTextarea,
  args: {
    label: 'Description',
    placeholder: 'Write a short description...',
    helperText: 'Visible to team members.',
    maxlength: 200,
    showCount: true,
    rows: 4,
  },
};

export default meta;
type Story = StoryObj<typeof UTextarea>;

export const Default: Story = {
  render: (args) => ({
    components: { UTextarea },
    setup() {
      const value = ref('');
      return { args, value };
    },
    template: `
      <div style="width: 420px;">
        <u-textarea v-bind="args" v-model="value" />
      </div>
    `,
  }),
};

export const WithError: Story = {
  args: {
    modelValue: 'Too short',
    error: 'Description must contain at least 20 characters.',
    required: true,
  },
};

export const AutoResize: Story = {
  render: () => ({
    components: { UTextarea },
    setup() {
      const value = ref('Type multiple lines to see the textarea expand automatically.');
      return { value };
    },
    template: `
      <div style="width: 420px;">
        <u-textarea v-model="value" label="Notes" auto-resize :rows="2" />
      </div>
    `,
  }),
};
