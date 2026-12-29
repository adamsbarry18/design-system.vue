import type { Meta, StoryObj } from '@storybook/vue3';
import { UCodeBlock } from '@/modules/ui/others';

const meta: Meta<typeof UCodeBlock> = {
  title: 'Others/CodeBlock',
  component: UCodeBlock,
  args: {
    filename: 'main.ts',
    language: 'ts',
    showLineNumbers: true,
    copyable: true,
    code: `import { createApp } from 'vue';
import { createDesignSystem } from 'design-system.vue';
import 'design-system.vue/theme.css';

createApp(App).use(createDesignSystem()).mount('#app');`,
  },
};

export default meta;
type Story = StoryObj<typeof UCodeBlock>;

export const Default: Story = {};
