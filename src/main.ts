import { createApp } from 'vue';
import './assets/style/main.scss';
import App from './App.vue';
import i18n from '@/i18n';
import router from '@/router';
import corePlugins from './plugins/core';
import * as allIcons from '@/modules/ui/icons';
import { registerIcons } from '@/modules/ui/icons/registry';

// Opt-in registration for string-based icons in the demo application.
registerIcons(allIcons);

const app = createApp(App);

app.use(router);
app.use(i18n);
app.use(corePlugins);

app.mount('#app');
