import { setup } from '@storybook/vue3';
import type { Decorator, Preview } from '@storybook/vue3';
import { vueRouter } from 'storybook-vue3-router';
import i18n from '@/i18n';
import './style.scss';
import '../src/assets/style/main.scss';
import corePlugins from '@/plugins/core';
import * as allIcons from '@/modules/ui/icons';
import { registerIcons } from '@/modules/ui/icons/registry';

// Opt-in registration for string-based icons in Storybook stories.
registerIcons(allIcons);

setup((app) => {
  app.use(i18n);
  app.use(corePlugins);
});

export const globalTypes = {
  locale: {
    name: 'Locale',
    description: 'Internationalization locale',
    defaultValue: 'fr',
    toolbar: {
      icon: 'globe',
      items: [
        { value: 'en', right: 'EN', title: 'English' },
        { value: 'fr', right: 'FR', title: 'Français' },
      ],
    },
  },
};

const withI18n: Decorator = (Story, context) => {
  const nextLocale = String(context.globals.locale || 'fr').startsWith('en') ? 'en' : 'fr';
  i18n.global.locale.value = nextLocale;
  return Story();
};

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [withI18n, vueRouter()],
  globalTypes,
  tags: ['autodocs'],
};

export default preview;
