import { App } from 'vue';
import { ElLoading } from 'element-plus';

function registerDirectives(app: App) {
  app.use(ElLoading);
}

export default {
  install: (app: App) => {
    registerDirectives(app);
  },
};
