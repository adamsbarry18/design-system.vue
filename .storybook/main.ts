import path from 'path';
import { fileURLToPath } from 'url';
import type { StorybookConfig } from '@storybook/vue3-vite';

const storybookBase = process.env.STORYBOOK_BASE_PATH || '/';

const config: StorybookConfig = {
  stories: ['../_resources/stories/**/*.stories.@(js|jsx|ts|tsx)'],

  addons: ['@storybook/addon-links', '@storybook/addon-essentials', '@storybook/addon-storysource'],

  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },

  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },

  async viteFinal(viteConfig) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(viteConfig, {
      base: storybookBase,
      optimizeDeps: {
        exclude: ['fsevents'],
      },
      resolve: {
        alias: {
          '@': path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src'),
        },
      },
    });
  },
};

export default config;
