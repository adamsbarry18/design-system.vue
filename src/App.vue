<template>
  <div id="app" :data-lang="locale">
    <a class="skip-link" href="#main-content">{{ $t('ds.skip') }}</a>

    <header class="ds-header">
      <router-link to="/" class="ds-brand">
        <img
          src="@/assets/images/logo.svg"
          alt=""
          width="32"
          height="32"
          class="ds-brand__logo"
          decoding="async"
        />
        <span class="ds-brand__name">{{ $t('ds.name') }}</span>
      </router-link>

      <nav class="ds-nav" :aria-label="$t('ds.nav.label')">
        <router-link to="/" class="ds-nav__link">{{ $t('ds.nav.home') }}</router-link>
        <router-link to="/showcase" class="ds-nav__link">{{ $t('ds.nav.showcase') }}</router-link>
        <a
          :href="storybookUrl"
          class="ds-nav__link"
          :title="storybookHint"
          :aria-label="$t('ds.nav.storybook')"
          @click="openStorybook"
        >
          {{ $t('ds.nav.storybook') }}
        </a>
      </nav>

      <div class="ds-header__actions">
        <button
          type="button"
          class="ds-tool-btn"
          :aria-label="themeAriaLabel"
          :title="themeAriaLabel"
          @click="toggleTheme"
        >
          <icon-base :icon="themeIcon" :size="18" color="currentColor" />
          {{ themeLabel }}
        </button>
        <button
          type="button"
          class="ds-tool-btn"
          :aria-label="localeAriaLabel"
          :title="localeAriaLabel"
          @click="toggleLocale"
        >
          {{ localeLabel }}
        </button>
      </div>
    </header>

    <p v-if="storybookNotice" class="ds-banner" role="status">{{ storybookNotice }}</p>

    <main id="main-content" ref="mainEl" class="ds-main" tabindex="-1">
      <router-view v-slot="{ Component }">
        <Suspense>
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
          <template #fallback>
            <div class="ds-fallback" role="status">{{ $t('ds.loading') }}</div>
          </template>
        </Suspense>
      </router-view>
    </main>

    <div class="visually-hidden" aria-live="polite">{{ storybookNotice || routeAnnouncement }}</div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useRoute } from 'vue-router';
  import { initializeDateLocale } from '@/libs/utils/Date';
  import { updateActiveLanguage } from '@/libs/utils/Language';
  import { storageService } from '@/libs/utils/StorageService';
  import { useTheme } from '@/composables/useTheme';
  import { useStorybookUrl } from '@/composables/useStorybookUrl';
  import IconBase from '@/modules/ui/icons/IconBase.vue';

  const { locale, t } = useI18n();
  const route = useRoute();
  const mainEl = ref<HTMLElement | null>(null);
  const { storybookUrl, openStorybook: openStorybookLink } = useStorybookUrl();
  const { isDark, toggleTheme } = useTheme();
  const storybookNotice = ref('');

  const themeIcon = computed(() => (isDark.value ? 'icon-theme-light' : 'icon-theme-dark'));
  const themeLabel = computed(() => t(isDark.value ? 'ds.theme.light' : 'ds.theme.dark'));
  const themeAriaLabel = computed(() =>
    t('ds.theme.toggle', { current: t(`ds.theme.${isDark.value ? 'dark' : 'light'}`) })
  );
  const localeLabel = computed(() => (locale.value === 'fr' ? 'FR' : 'EN'));
  const localeAriaLabel = computed(() => t(locale.value === 'fr' ? 'ds.locale.to-en' : 'ds.locale.to-fr'));
  const storybookHint = computed(() =>
    import.meta.env.DEV ? t('ds.nav.storybook-hint') : t('ds.nav.storybook')
  );
  const routeAnnouncement = computed(() => String(t(String(route.meta.titleKey || 'ds.name'))));

  function toggleLocale() {
    updateActiveLanguage(locale.value === 'fr' ? 'en' : 'fr');
  }

  async function openStorybook(event: MouseEvent) {
    storybookNotice.value = '';
    const opened = await openStorybookLink(event);
    if (!opened) {
      storybookNotice.value = t('ds.nav.storybook-offline');
    }
  }

  watch(
    locale,
    (lang) => {
      document.documentElement.lang = lang;
    },
    { immediate: true }
  );

  watch(
    () => route.fullPath,
    () => {
      mainEl.value?.focus();
    }
  );

  onMounted(() => {
    const storedLang = storageService.getLanguage();
    const langToUse: 'en' | 'fr' = storedLang === 'en' || storedLang === 'fr' ? storedLang : 'fr';
    initializeDateLocale(langToUse);
    locale.value = langToUse;
  });
</script>

<style lang="scss">
  .skip-link {
    position: absolute;
    left: 12px;
    top: -48px;
    z-index: 100;
    padding: 8px 12px;
    background: var(--color-primary-500);
    color: var(--color-white);
    border-radius: 6px;
    text-decoration: none;

    &:focus {
      top: 12px;
    }
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .fade-enter-active,
    .fade-leave-active {
      transition: none;
    }
  }

  body {
    margin: 0;
    padding: 0;
    background-color: var(--color-neutral-100);
    color: var(--color-text-primary);
    min-height: 100vh;

    *,
    *:before,
    *:after {
      box-sizing: border-box;
    }
  }

  #app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  .ds-header {
    display: flex;
    align-items: center;
    gap: 24px;
    min-height: 64px;
    padding: 0 24px;
    background: var(--color-background-white);
    box-shadow: var(--box-shadow-s);
    position: sticky;
    top: 0;
    z-index: 20;
  }

  .ds-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--color-text-primary);
    font-weight: 600;

    &:focus-visible {
      outline: 2px solid var(--color-primary-500);
      outline-offset: 3px;
      border-radius: 6px;
    }

    &__logo {
      width: 32px;
      height: 32px;
      object-fit: contain;
      border-radius: 8px;
    }

    &__name {
      white-space: nowrap;
    }
  }

  .ds-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;

    &__link {
      text-decoration: none;
      color: var(--color-neutral-700);
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 14px;

      &:hover,
      &.router-link-exact-active {
        color: var(--color-primary-500);
        background: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: 2px solid var(--color-primary-500);
        outline-offset: 2px;
      }
    }
  }

  .ds-header__actions {
    display: flex;
    gap: 8px;
  }

  .ds-tool-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--color-grey-300);
    border-radius: 6px;
    background: var(--color-grey-100);
    color: var(--color-text-primary);
    font-size: var(--caption);
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: var(--color-grey-200);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary-500);
      outline-offset: 2px;
    }
  }

  .ds-banner {
    margin: 0;
    padding: 10px 24px;
    background: var(--color-warning-100);
    color: var(--color-warning-800);
    font-size: 14px;
  }

  .ds-main {
    flex: 1;
    width: 100%;

    &:focus {
      outline: none;
    }
  }

  .ds-fallback {
    padding: 48px 24px;
    text-align: center;
    color: var(--color-neutral-700);
  }

  @media (max-width: 720px) {
    .ds-header {
      flex-wrap: wrap;
      padding: 12px 16px;
    }

    .ds-nav {
      order: 3;
      width: 100%;
    }
  }
</style>
