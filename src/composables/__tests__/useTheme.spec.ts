import { createApp, defineComponent } from 'vue';
import { describe, expect, it, beforeEach } from 'vitest';
import { useTheme } from '../useTheme';

function withTheme(run: (api: ReturnType<typeof useTheme>) => void) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(
    defineComponent({
      setup() {
        const api = useTheme();
        run(api);
        return () => null;
      },
    })
  );
  app.mount(el);
  app.unmount();
  el.remove();
}

describe('useTheme', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    document.body.className = '';
    localStorage.clear();
  });

  it('applique les classes dark sur html et body', () => {
    withTheme(({ setTheme, currentTheme }) => {
      setTheme('dark');
      expect(currentTheme.value).toBe('dark');
      expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.body.classList.contains('dark')).toBe(true);
      expect(document.documentElement.style.colorScheme).toBe('dark');
      expect(localStorage.getItem('theme')).toBe('dark');
    });
  });

  it('bascule de dark vers light via toggleTheme', () => {
    withTheme(({ setTheme, toggleTheme, isDark }) => {
      setTheme('dark');
      expect(isDark.value).toBe(true);
      toggleTheme();
      expect(document.documentElement.classList.contains('light-theme')).toBe(true);
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(isDark.value).toBe(false);
    });
  });
});
