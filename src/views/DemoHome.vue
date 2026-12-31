<template>
  <div class="demo-home">
    <section class="hero">
      <img
        src="@/assets/images/logo.svg"
        :alt="$t('ds.name')"
        width="72"
        height="72"
        class="hero__logo"
        decoding="async"
      />
      <h1>{{ $t('ds.home.title') }}</h1>
      <p>{{ $t('ds.home.subtitle') }}</p>
      <div class="hero__actions">
        <u-button type="primary" icon="icon-explore" @click="goShowcase()">
          {{ $t('ds.home.cta-showcase') }}
        </u-button>
        <u-button type="secondary" icon="icon-open-out" @click="openStorybook">
          {{ $t('ds.home.cta-storybook') }}
        </u-button>
      </div>
      <p v-if="storybookNotice" class="hero__notice" role="status">{{ storybookNotice }}</p>
    </section>

    <section class="kpis" :aria-label="$t('ds.home.highlights')">
      <u-kpi-card :value="100" value-label="+" :title="$t('ds.home.kpi.components')" trend-type="increase" />
      <u-kpi-card
        value="Vue 3"
        :title="$t('ds.home.kpi.stack')"
        description="Vite · TypeScript · Zero UI Framework"
      />
      <u-kpi-card
        value="Storybook 8"
        :title="$t('ds.home.kpi.docs')"
        :description="$t('ds.home.kpi.docs-desc')"
      />
    </section>

    <section v-for="section in sections" :key="section.titleKey" class="categories">
      <h2>{{ $t(section.titleKey) }}</h2>
      <u-grid>
        <router-link
          v-for="category in section.items"
          :key="category.id"
          class="category-link"
          :to="{ name: 'showcase', query: { tab: category.id } }"
        >
          <u-catalogue-card>
            <template #title>
              <icon-base :icon="category.icon" :size="22" />
              <span>{{ $t(category.titleKey) }}</span>
            </template>
            <p>{{ $t(category.descKey) }}</p>
            <template #explore-button>
              <span class="explore-label">{{ $t('ds.home.explore') }}</span>
            </template>
          </u-catalogue-card>
        </router-link>
      </u-grid>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useRouter } from 'vue-router';
  import UButton from '@/modules/ui/basic/UButton.vue';
  import UKpiCard from '@/modules/ui/data/UKpiCard.vue';
  import UGrid from '@/modules/ui/layout/UGrid.vue';
  import UCatalogueCard from '@/modules/ui/layout/UCatalogueCard.vue';
  import IconBase from '@/modules/ui/icons/IconBase.vue';
  import { useStorybookUrl } from '@/composables/useStorybookUrl';

  const router = useRouter();
  const { t } = useI18n();
  const { openStorybook: openStorybookLink } = useStorybookUrl();
  const storybookNotice = ref('');

  const foundations = [
    { id: 'color', icon: 'icon-color-theme', titleKey: 'ds.cat.color', descKey: 'ds.cat.color.desc' },
    {
      id: 'typography',
      icon: 'icon-creative-html',
      titleKey: 'ds.cat.typography',
      descKey: 'ds.cat.typography.desc',
    },
    { id: 'icons', icon: 'icon-pixel', titleKey: 'ds.cat.icons', descKey: 'ds.cat.icons.desc' },
  ] as const;

  const categories = [
    { id: 'basic', icon: 'icon-action', titleKey: 'ds.cat.basic', descKey: 'ds.cat.basic.desc' },
    { id: 'forms', icon: 'icon-edit', titleKey: 'ds.cat.forms', descKey: 'ds.cat.forms.desc' },
    { id: 'data', icon: 'icon-data', titleKey: 'ds.cat.data', descKey: 'ds.cat.data.desc' },
    {
      id: 'navigation',
      icon: 'icon-explore',
      titleKey: 'ds.cat.navigation',
      descKey: 'ds.cat.navigation.desc',
    },
    { id: 'layout', icon: 'icon-dashboard', titleKey: 'ds.cat.layout', descKey: 'ds.cat.layout.desc' },
    { id: 'filter', icon: 'icon-filter', titleKey: 'ds.cat.filter', descKey: 'ds.cat.filter.desc' },
    { id: 'notice', icon: 'icon-info', titleKey: 'ds.cat.notice', descKey: 'ds.cat.notice.desc' },
    { id: 'others', icon: 'icon-settings', titleKey: 'ds.cat.others', descKey: 'ds.cat.others.desc' },
  ] as const;

  const sections = [
    { titleKey: 'ds.home.foundations', items: foundations },
    { titleKey: 'ds.home.categories', items: categories },
  ] as const;

  function goShowcase(tab = 'basic') {
    router.push({ name: 'showcase', query: { tab } });
  }

  async function openStorybook() {
    storybookNotice.value = '';
    const opened = await openStorybookLink();
    if (!opened) {
      storybookNotice.value = t('ds.nav.storybook-offline');
    }
  }
</script>

<style scoped lang="scss">
  .demo-home {
    max-width: 1120px;
    margin: 0 auto;
    padding: 40px 24px 72px;
    display: flex;
    flex-direction: column;
    gap: 48px;
  }

  .hero {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 32px 16px 8px;

    &__logo {
      width: 72px;
      height: 72px;
      object-fit: contain;
    }

    h1 {
      margin: 0;
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--color-text-primary);
    }

    p {
      max-width: 640px;
      margin: 0;
      line-height: 1.5;
    }

    &__actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 8px;
    }

    &__notice {
      max-width: 520px;
      color: var(--color-warning-800);
      font-size: 14px;
    }

    p:not(.hero__notice) {
      color: var(--color-neutral-700);
    }
  }

  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px;
  }

  .categories {
    h2 {
      margin: 0 0 20px;
      font-size: 1.5rem;
    }

    p {
      margin: 0;
      color: var(--color-neutral-700);
      line-height: 1.45;
    }
  }

  .category-link {
    display: block;
    text-decoration: none;
    color: inherit;
    border-radius: 5px;

    &:focus-visible {
      outline: 2px solid var(--color-primary-500);
      outline-offset: 3px;
    }
  }

  .explore-label {
    color: var(--color-primary-500);
    font-size: var(--paragraph-03);
    font-weight: 600;
  }
</style>
