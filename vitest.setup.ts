import { config } from '@vue/test-utils';
import 'vitest-axe/extend-expect';
import { dsD, dsN, dsT, dsTe } from './src/lib/i18n';

// Provide lightweight global i18n helpers for component tests without vue-i18n.
config.global.mocks = {
  $t: dsT,
  $te: dsTe,
  $d: dsD,
  $n: dsN,
};
