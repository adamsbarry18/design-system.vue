import { computed, ref, onMounted, onUnmounted } from 'vue';
import { storageService } from '@/libs/utils/StorageService';
import type { Theme } from '@/types/Theme';

const THEME_KEY = 'theme';
const currentTheme = ref<Theme>((storageService.getItem(THEME_KEY) as Theme) || 'system');

let mediaQueryList: MediaQueryList | null = null;
let systemThemeChangeHandler: ((event: MediaQueryListEvent) => void) | null = null;

function resolveEffectiveTheme(theme: Theme): 'light' | 'dark' {
  if (typeof window === 'undefined') {
    return 'light';
  }
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
}

function applyThemeToDOM(theme: Theme): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  const effectiveTheme = resolveEffectiveTheme(theme);
  const isDark = effectiveTheme === 'dark';

  root.classList.remove('light-theme', 'dark-theme');
  root.classList.add(isDark ? 'dark-theme' : 'light-theme');
  root.classList.toggle('dark', isDark);
  root.setAttribute('data-theme', effectiveTheme);
  document.body.classList.toggle('dark', isDark);
  root.style.colorScheme = effectiveTheme;

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute('content', isDark ? '#141414' : '#ffffff');
  }
}

function updateSystemThemeListener(theme: Theme): void {
  if (typeof window === 'undefined') {
    return;
  }
  if (mediaQueryList && systemThemeChangeHandler) {
    mediaQueryList.removeEventListener('change', systemThemeChangeHandler);
    systemThemeChangeHandler = null;
    mediaQueryList = null;
  }

  if (theme === 'system') {
    mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)');
    systemThemeChangeHandler = () => applyThemeToDOM('system');
    mediaQueryList.addEventListener('change', systemThemeChangeHandler);
  }
}

function applyManagedTheme(theme: Theme): void {
  currentTheme.value = theme;
  storageService.setItem(THEME_KEY, theme);
  applyThemeToDOM(theme);
  updateSystemThemeListener(theme);
}

if (typeof window !== 'undefined') {
  applyThemeToDOM(currentTheme.value);
}

export function useTheme() {
  onMounted(() => {
    applyManagedTheme(currentTheme.value);
  });

  onUnmounted(() => {
    if (mediaQueryList && systemThemeChangeHandler) {
      mediaQueryList.removeEventListener('change', systemThemeChangeHandler);
    }
  });

  const isDark = computed(() => resolveEffectiveTheme(currentTheme.value) === 'dark');

  const toggleTheme = () => {
    applyManagedTheme(isDark.value ? 'light' : 'dark');
  };

  return {
    currentTheme,
    isDark,
    toggleTheme,
    setTheme: applyManagedTheme,
  };
}
