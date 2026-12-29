import type { FormatDateFn, FormatNumberFn, HasKeyFn, TranslateFn } from './src/lib/i18n';

declare module 'vue' {
  interface ComponentCustomProperties {
    $t: TranslateFn;
    $te: HasKeyFn;
    $d: FormatDateFn;
    $n: FormatNumberFn;
  }
}
