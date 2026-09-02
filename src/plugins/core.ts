import global from './global';
import shortcutManager from './shortcutManager';
import type { App, Plugin } from 'vue';

const corePlugins: Plugin = {
  install: (app: App) => {
    app.use(global);
    app.use(shortcutManager);
  },
};

export default corePlugins;
