<template>
  <div class="demo-typography">
    <p class="demo-typography__hint">{{ $t('ds.showcase.typo-hint') }}</p>
    <article v-for="style in typeStyles" :key="style.token" class="type-row">
      <p class="type-row__sample" :style="style.css">{{ style.sample }}</p>
      <dl class="type-row__meta">
        <div>
          <dt>{{ $t('ds.showcase.typo-token') }}</dt>
          <dd>
            <button type="button" @click="copyValue(style.token)">{{ style.token }}</button>
          </dd>
        </div>
        <div>
          <dt>{{ $t('ds.showcase.typo-size') }}</dt>
          <dd>{{ style.size }}</dd>
        </div>
        <div>
          <dt>{{ $t('ds.showcase.typo-weight') }}</dt>
          <dd>{{ style.weight }}</dd>
        </div>
      </dl>
    </article>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { getCssVariable } from '@/libs/utils/Style';
  import { useNotification } from '@/composables/notification';

  const { t } = useI18n();
  const { $successMsg } = useNotification();

  const typeStyles = computed(() => {
    const sample = t('ds.showcase.typo-sample');
    return [
      {
        token: '--heading-01',
        sample,
        weight: 900,
        css: { fontSize: 'var(--heading-01)', fontWeight: 900 },
      },
      {
        token: '--heading-02',
        sample,
        weight: 900,
        css: { fontSize: 'var(--heading-02)', fontWeight: 900 },
      },
      {
        token: '--heading-03',
        sample,
        weight: 900,
        css: { fontSize: 'var(--heading-03)', fontWeight: 900 },
      },
      {
        token: '--heading-04',
        sample,
        weight: 700,
        css: { fontSize: 'var(--heading-04)', fontWeight: 700 },
      },
      {
        token: '--subheading',
        sample,
        weight: 500,
        css: { fontSize: 'var(--subheading)', fontWeight: 500 },
      },
      {
        token: '--paragraph-01',
        sample,
        weight: 400,
        css: { fontSize: 'var(--paragraph-01)', fontWeight: 400 },
      },
      {
        token: '--paragraph-02',
        sample,
        weight: 400,
        css: { fontSize: 'var(--paragraph-02)', fontWeight: 400 },
      },
      {
        token: '--paragraph-03',
        sample,
        weight: 400,
        css: { fontSize: 'var(--paragraph-03)', fontWeight: 400 },
      },
      {
        token: '--caption',
        sample,
        weight: 400,
        css: { fontSize: 'var(--caption)', fontWeight: 400 },
      },
      {
        token: '--footer',
        sample,
        weight: 400,
        css: { fontSize: 'var(--footer)', fontWeight: 400 },
      },
    ].map((item) => ({
      ...item,
      size: getCssVariable(item.token) || '—',
    }));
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
  .demo-typography {
    display: flex;
    flex-direction: column;
    gap: 8px;

    &__hint {
      margin: 0 0 12px;
      color: var(--color-neutral-700);
      font-size: var(--paragraph-03);
    }
  }

  .type-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(180px, 240px);
    gap: 16px;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid var(--color-neutral-200);

    &__sample {
      margin: 0;
      color: var(--color-text-primary);
      line-height: 1.25;
    }

    &__meta {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 0;

      div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }

      dt {
        color: var(--color-neutral-600);
        font-size: var(--caption);
      }

      dd {
        margin: 0;
        font-size: var(--caption);
        font-weight: 600;
      }

      button {
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
    }
  }

  @media (max-width: 720px) {
    .type-row {
      grid-template-columns: 1fr;
    }
  }
</style>
