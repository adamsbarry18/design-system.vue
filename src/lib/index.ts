export * from '../modules/ui/basic';
export * from '../modules/ui/data';
export * from '../modules/ui/filter';
export * from '../modules/ui/forms';
export * from '../modules/ui/icons';
export * from '../modules/ui/layout';
export * from '../modules/ui/navigation';
export * from '../modules/ui/notice';
export * from '../modules/ui/others';

// Note: Heavy optional entries are exported separately via subpath imports:
// - `design-system.vue/charts` (ECharts)
// - `design-system.vue/editor` (CodeMirror)
export { createDesignSystem, type DesignSystemOptions } from './plugin';
export {
  configureDsI18n,
  bindDsLocaleGetter,
  getDsLocale,
  setDsLocale,
  useDsI18n,
  dsT,
  dsTe,
  dsD,
  dsN,
  type DsI18nConfig,
  type DsLocale,
  type DsMessages,
  type DsDateFormat,
  type HasKeyFn,
} from './i18n';
export { generateId } from './id';
export { dsLogger } from './logger';
export {
  createStorageService,
  storageService,
  type StorageAdapter,
  type StorageServiceOptions,
} from '../libs/utils/StorageService';
