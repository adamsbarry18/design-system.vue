import i18n from '@/i18n';
import { initializeDateLocale } from './Date';
import { storageService } from './StorageService';

export function updateActiveLanguage(lang: 'en' | 'fr', forceReload: boolean = false): void {
  storageService.setLanguage(lang);
  i18n.global.locale.value = lang;
  initializeDateLocale(lang);

  if (forceReload) {
    location.reload();
  }
}
