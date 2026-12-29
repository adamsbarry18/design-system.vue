import type { Meta, StoryObj } from '@storybook/vue3';
import { UField } from '@/modules/ui/forms';

const meta: Meta<typeof UField> = {
  title: 'Forms/Field',
  component: UField,
  args: {
    label: 'Project name',
    hint: 'Required',
    helperText: 'Use lowercase letters and dashes.',
    required: true,
  },
};

export default meta;
type Story = StoryObj<typeof UField>;

export const Default: Story = {
  render: (args) => ({
    components: { UField },
    setup() {
      return { args };
    },
    template: `
      <div style="width: 360px;">
        <u-field v-bind="args">
          <template #default="{ id, describedBy, invalid }">
            <input
              :id="id"
              :aria-describedby="describedBy"
              :aria-invalid="invalid ? 'true' : undefined"
              type="text"
              placeholder="my-design-system"
              style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-input-border); border-radius: 4px;"
            />
          </template>
        </u-field>
      </div>
    `,
  }),
};

export const WithError: Story = {
  ...Default,
  args: {
    label: 'Email',
    error: 'Please enter a valid email address.',
    required: true,
  },
};
