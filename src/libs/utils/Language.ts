import { setDsLocale } from '@/lib/i18n';
import { initializeDateLocale } from './Date';
import { storageService } from './StorageService';

export function updateActiveLanguage(lang: 'en' | 'fr', forceReload: boolean = false): void {
  storageService.setLanguage(lang);
  setDsLocale(lang);
  initializeDateLocale(lang);

  if (forceReload) {
    location.reload();
  }
}
