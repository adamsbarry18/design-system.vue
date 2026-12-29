import type { App, Plugin } from 'vue';
import { configureDsI18n, dsD, dsN, dsT, dsTe, type DsI18nConfig } from './i18n';

export interface DesignSystemOptions {
  /** Configuration i18n optionnelle (fonctionne avec ou sans `vue-i18n`). */
  i18n?: DsI18nConfig;
}

/**
 * Plugin Vue 3 pour initialiser le design system.
 * Configure la couche i18n et n'enregistre `$t` / `$d` / `$n` que s'ils sont absents
 * (ne rentre jamais en conflit avec `vue-i18n`).
 */
export function createDesignSystem(options: DesignSystemOptions = {}): Plugin {
  return {
    install(app: App) {
      if (options.i18n) {
        configureDsI18n(options.i18n);
      }

      const globals = app.config.globalProperties as Record<string, unknown>;
      if (typeof globals.$t !== 'function') {
        globals.$t = dsT;
      }
      if (typeof globals.$te !== 'function') {
        globals.$te = dsTe;
      }
      if (typeof globals.$d !== 'function') {
        globals.$d = dsD;
      }
      if (typeof globals.$n !== 'function') {
        globals.$n = dsN;
      }
    },
  };
}
