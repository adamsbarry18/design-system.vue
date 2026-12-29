import type { Meta, StoryObj } from '@storybook/vue3';
import { UTimeline } from '@/modules/ui/data';

const meta: Meta<typeof UTimeline> = {
  title: 'Data/Timeline',
  component: UTimeline,
  args: {
    items: [
      {
        id: 1,
        title: 'Release drafted',
        timestamp: '10:00',
        description: 'Version 1.0.0 changelog prepared.',
        status: 'success',
      },
      {
        id: 2,
        title: 'Security checks running',
        timestamp: '10:15',
        description: 'CodeQL and npm audit in progress.',
        status: 'active',
      },
      {
        id: 3,
        title: 'Publish to npm',
        timestamp: 'Pending',
        description: 'OIDC Trusted Publishing with provenance.',
        status: 'default',
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof UTimeline>;

export const Default: Story = {};
