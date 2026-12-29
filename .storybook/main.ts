import path from 'path';
import { fileURLToPath } from 'url';
import type { WarningHandlerWithDefault } from 'rollup';
import type { StorybookConfig } from '@storybook/vue3-vite';

const storybookBase = process.env.STORYBOOK_BASE_PATH || '/';

function isStorybookPreviewEvalWarning(warning: { code?: string; id?: string; message?: string }): boolean {
  if (warning.code !== 'EVAL') {
    return false;
  }
  const origin = `${warning.id ?? ''} ${warning.message ?? ''}`;
  return origin.includes('@storybook/core');
}

const config: StorybookConfig = {
  stories: ['../_resources/stories/**/*.stories.@(js|jsx|ts|tsx)'],

  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-storysource',
    '@storybook/addon-a11y',
  ],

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
    const merged = mergeConfig(viteConfig, {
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

    const previousOnWarn = merged.build?.rollupOptions?.onwarn;
    merged.build ??= {};
    merged.build.rollupOptions ??= {};
    const onwarn: WarningHandlerWithDefault = (warning, warn) => {
      if (isStorybookPreviewEvalWarning(warning)) {
        return;
      }
      if (previousOnWarn) {
        previousOnWarn(warning, warn);
        return;
      }
      warn(warning);
    };
    merged.build.rollupOptions.onwarn = onwarn;

    return merged;
  },
};

export default config;
