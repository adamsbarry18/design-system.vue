import type { App } from 'vue';

// Reserved hook for future global directives (ElLoading removed in Phase A — 0 v-loading usages).
export default {
  install: (_app: App) => {
    void _app;
  },
};
