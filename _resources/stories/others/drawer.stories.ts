import type { Meta, StoryObj } from '@storybook/vue3';
import { ref } from 'vue';
import { UDrawer } from '@/modules/ui/others';
import { UButton } from '@/modules/ui/basic';

const meta: Meta<typeof UDrawer> = {
  title: 'Others/Drawer',
  component: UDrawer,
  argTypes: {
    placement: { control: 'select', options: ['left', 'right', 'top', 'bottom'] },
  },
  args: {
    title: 'Drawer title',
    placement: 'right',
    size: '420px',
    closable: true,
    closeOnBackdrop: true,
    closeOnEsc: true,
  },
};

export default meta;
type Story = StoryObj<typeof UDrawer>;

export const Default: Story = {
  render: (args) => ({
    components: { UDrawer, UButton },
    setup() {
      const open = ref(false);
      return { args, open };
    },
    template: `
      <div>
        <u-button type="primary" @click="open = true">Open drawer</u-button>
        <u-drawer v-bind="args" v-model="open">
          <p>Drawer content goes here.</p>
          <template #footer>
            <u-button type="secondary" @click="open = false">Cancel</u-button>
            <u-button type="primary" @click="open = false">Save</u-button>
          </template>
        </u-drawer>
      </div>
    `,
  }),
};
