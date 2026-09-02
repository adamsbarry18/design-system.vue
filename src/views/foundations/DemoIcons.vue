<template>
  <div class="demo-icons">
    <u-search-bar v-model="query" :placeholder="$t('ds.showcase.icons-search')" />
    <p v-if="!filteredGroups.length" class="demo-icons__empty">{{ $t('ds.showcase.icons-empty') }}</p>
    <section v-for="group in filteredGroups" :key="group.id" class="demo-icons__group">
      <h3>
        {{ group.label }} <span>{{ group.icons.length }}</span>
      </h3>
      <div class="icon-grid">
        <button
          v-for="icon in group.icons"
          :key="icon"
          type="button"
          class="icon-tile"
          :title="$t('ds.showcase.colors-copy')"
          @click="copyValue(icon)"
        >
          <icon-base :icon="icon" :size="40" color="var(--color-neutral-700)" />
          <span>{{ icon }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import IconBase from '@/modules/ui/icons/IconBase.vue';
  import * as Icons from '@/modules/ui/icons';
  import USearchBar from '@/modules/ui/others/USearchBar.vue';
  import { useNotification } from '@/composables/notification';

  const STATUS_ICONS = new Set([
    'icon-active',
    'icon-completed',
    'icon-success',
    'icon-paused',
    'icon-draft',
    'icon-planned',
    'icon-running',
    'icon-error',
    'icon-stop',
    'icon-started',
    'icon-validated',
  ]);

  const { t } = useI18n();
  const { $successMsg } = useNotification();
  const query = ref('');

  function toIconName(exportName: string): string {
    return exportName
      .replace(/\.?([A-Z])/g, (_match, letter: string) => `-${letter.toLowerCase()}`)
      .replace(/^-/, '');
  }

  const allIconNames = Object.keys(Icons)
    .filter((key) => key !== 'IconBase')
    .map(toIconName);

  const groupedIcons = computed(() => {
    return [
      {
        id: 'statuses',
        label: t('ds.showcase.icons-statuses'),
        icons: allIconNames.filter((name) => STATUS_ICONS.has(name)).sort(),
      },
      {
        id: 'universes',
        label: t('ds.showcase.icons-universes'),
        icons: allIconNames.filter((name) => name.includes('univers')).sort(),
      },
      {
        id: 'misc',
        label: t('ds.showcase.icons-misc'),
        icons: allIconNames.filter((name) => !STATUS_ICONS.has(name) && !name.includes('univers')).sort(),
      },
    ];
  });

  const filteredGroups = computed(() => {
    const needle = query.value.trim().toLowerCase();
    return groupedIcons.value
      .map((group) => ({
        ...group,
        icons: needle ? group.icons.filter((icon) => icon.includes(needle)) : group.icons,
      }))
      .filter((group) => group.icons.length > 0);
  });

  async function copyValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      $successMsg(t('commons.copied'));
    } catch {
      // Presse-papier indisponible
    }
  }
</script>

<style scoped lang="scss">
  .demo-icons {
    display: flex;
    flex-direction: column;
    gap: 28px;

    :deep(.u-search-bar) {
      max-width: 420px;
    }

    &__empty {
      margin: 0;
      color: var(--color-neutral-700);
    }

    &__group h3 {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin: 0 0 16px;
      font-size: var(--heading-04);

      span {
        color: var(--color-neutral-500);
        font-size: var(--caption);
        font-weight: 600;
      }
    }
  }

  .icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
    gap: 12px;
  }

  .icon-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    min-height: 120px;
    padding: 16px 8px;
    border: 1px solid var(--color-neutral-200);
    border-radius: 8px;
    background: var(--color-background-white);
    color: var(--color-text-primary);
    cursor: pointer;

    &:hover,
    &:focus-visible {
      border-color: var(--color-primary-400);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary-500);
      outline-offset: 2px;
    }

    span {
      font-size: var(--caption);
      text-align: center;
      word-break: break-word;
      line-height: 1.3;
    }
  }
</style>
