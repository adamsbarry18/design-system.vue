import type { Meta, StoryObj } from '@storybook/vue3';
import { UKbd } from '@/modules/ui/others';

const meta: Meta<typeof UKbd> = {
  title: 'Others/Kbd',
  component: UKbd,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: {
    keys: ['Ctrl', 'K'],
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof UKbd>;

export const ShortcutCombo: Story = {};

export const Sizes: Story = {
  render: () => ({
    components: { UKbd },
    template: `
      <div class="story-row">
        <u-kbd size="sm">Esc</u-kbd>
        <u-kbd size="md" :keys="['⌘', 'K']" />
        <u-kbd size="lg" :keys="['Ctrl', 'Shift', 'P']" />
      </div>
    `,
  }),
};
