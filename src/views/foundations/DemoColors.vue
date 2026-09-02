<template>
  <div class="demo-colors">
    <p class="demo-colors__hint">{{ $t('ds.showcase.colors-hint') }}</p>
    <u-toggle-button v-model="activeGroup" :options="groupOptions" />

    <section v-for="palette in visiblePalettes" :key="palette.id" class="demo-colors__palette">
      <h3 v-if="palette.label">{{ palette.label }}</h3>
      <div class="swatches">
        <button
          v-for="swatch in palette.swatches"
          :key="swatch.token"
          type="button"
          class="swatch"
          :title="$t('ds.showcase.colors-copy')"
          @click="copyValue(swatch.token)"
        >
          <span
            class="swatch__fill"
            :class="{ '-bordered': swatch.needsBorder }"
            :style="{ background: `var(${swatch.token})` }"
          />
          <span class="swatch__name">{{ swatch.name }}</span>
          <span class="swatch__hex" @click.stop="copyValue(swatch.hex)">{{ swatch.hex }}</span>
        </button>
      </div>
    </section>

    <section v-if="activeGroup === 'shadows'" class="demo-colors__palette">
      <div class="shadows">
        <article v-for="shadow in shadowTokens" :key="shadow.token" class="shadow-card">
          <div class="shadow-card__preview" :style="{ boxShadow: `var(${shadow.token})` }" />
          <button type="button" class="shadow-card__label" @click="copyValue(shadow.token)">
            {{ shadow.name }}
          </button>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref } from 'vue';
  import { useI18n } from 'vue-i18n';
  import UToggleButton from '@/modules/ui/forms/UToggleButton.vue';
  import { useNotification } from '@/composables/notification';
  import { getColorContrast, resolveCssColorToHex } from '@/libs/utils/Color';

  type ColorGroupId = 'base' | 'utilities' | 'status' | 'dataviz' | 'shadows';

  const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

  const { t } = useI18n();
  const { $successMsg } = useNotification();
  const activeGroup = ref<ColorGroupId>('base');
  const themeTick = ref(0);

  const groupOptions = computed(() => [
    { value: 'base', label: t('ds.showcase.colors-base') },
    { value: 'utilities', label: t('ds.showcase.colors-utilities') },
    { value: 'status', label: t('ds.showcase.colors-status') },
    { value: 'dataviz', label: t('ds.showcase.colors-dataviz') },
    { value: 'shadows', label: t('ds.showcase.colors-shadows') },
  ]);

  function scaleTokens(family: string): string[] {
    return SCALE_STEPS.map((step) => `--color-${family}-${step}`);
  }

  function toSwatch(token: string) {
    const hex = resolveCssColorToHex(token);
    return {
      token,
      name: token.replace(/^--/, ''),
      hex,
      needsBorder: getColorContrast(hex) === 'dark',
    };
  }

  type PaletteDef = { id: string; label: string; tokens: string[] };

  const palettesByGroup: Record<Exclude<ColorGroupId, 'shadows'>, PaletteDef[]> = {
    base: [
      { id: 'core', label: '', tokens: ['--color-white', '--color-black'] },
      { id: 'grey', label: 'grey', tokens: scaleTokens('grey') },
      { id: 'yellow', label: 'yellow', tokens: scaleTokens('yellow') },
      { id: 'blue', label: 'blue', tokens: scaleTokens('blue') },
      { id: 'green', label: 'green', tokens: scaleTokens('green') },
      { id: 'orange', label: 'orange', tokens: scaleTokens('orange') },
      { id: 'red', label: 'red', tokens: scaleTokens('red') },
      { id: 'purple', label: 'purple', tokens: scaleTokens('purple') },
      { id: 'brown', label: 'brown', tokens: scaleTokens('brown') },
      { id: 'light-blue', label: 'light-blue', tokens: scaleTokens('light-blue') },
    ],
    utilities: [
      { id: 'neutral', label: 'neutral', tokens: scaleTokens('neutral') },
      { id: 'primary', label: 'primary', tokens: scaleTokens('primary') },
      { id: 'warning', label: 'warning', tokens: scaleTokens('warning') },
      { id: 'alternative-1', label: 'alternative-1', tokens: scaleTokens('alternative-1') },
      { id: 'alternative-2', label: 'alternative-2', tokens: scaleTokens('alternative-2') },
      { id: 'alternative-3', label: 'alternative-3', tokens: scaleTokens('alternative-3') },
      { id: 'alternative-4', label: 'alternative-4', tokens: scaleTokens('alternative-4') },
      {
        id: 'text',
        label: 'text',
        tokens: [
          '--color-text-primary',
          '--color-text-secondary',
          '--color-text-placeholder',
          '--color-text-disabled',
          '--color-text-link',
          '--color-background-white',
          '--color-background-light',
        ],
      },
    ],
    status: [
      {
        id: 'status',
        label: '',
        tokens: [
          '--color-status-draft',
          '--color-status-planned',
          '--color-status-running',
          '--color-status-active',
          '--color-status-completed',
          '--color-status-success',
          '--color-status-validated',
          '--color-status-paused',
          '--color-status-warning',
          '--color-status-error',
          '--color-status-deleted',
          '--color-disabled-content',
          '--color-disabled-bg',
        ],
      },
    ],
    dataviz: [
      {
        id: 'dataviz',
        label: '',
        tokens: [
          '--color-dataviz-1',
          '--color-dataviz-2',
          '--color-dataviz-3',
          '--color-dataviz-4',
          '--color-dataviz-5',
          '--color-dataviz-6',
        ],
      },
    ],
  };

  const visiblePalettes = computed(() => {
    void themeTick.value;
    if (activeGroup.value === 'shadows') {
      return [];
    }
    return palettesByGroup[activeGroup.value].map((palette) => ({
      id: palette.id,
      label: palette.label,
      swatches: palette.tokens.map(toSwatch),
    }));
  });

  const shadowTokens = [
    { token: '--box-shadow-s', name: 'box-shadow-s' },
    { token: '--box-shadow-m', name: 'box-shadow-m' },
    { token: '--box-shadow-l', name: 'box-shadow-l' },
    { token: '--box-shadow-xl', name: 'box-shadow-xl' },
  ];

  let themeObserver: MutationObserver | null = null;

  onMounted(() => {
    themeObserver = new MutationObserver(() => {
      themeTick.value += 1;
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
  });

  onUnmounted(() => {
    themeObserver?.disconnect();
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
  .demo-colors {
    display: flex;
    flex-direction: column;
    gap: 24px;

    &__hint {
      margin: 0;
      color: var(--color-neutral-700);
      font-size: var(--paragraph-03);
    }

    :deep(.u-toggle-button-container) {
      max-width: 100%;
      overflow-x: auto;
    }

    &__palette {
      h3 {
        margin: 0 0 12px;
        font-size: var(--heading-04);
        text-transform: capitalize;
      }
    }
  }

  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: 12px;
  }

  .swatch {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    text-align: left;
    color: inherit;

    &:focus-visible {
      outline: 2px solid var(--color-primary-500);
      outline-offset: 3px;
      border-radius: 8px;
    }

    &__fill {
      display: block;
      height: 64px;
      border-radius: 8px;

      &.-bordered {
        border: 1px solid var(--color-neutral-300);
      }
    }

    &__name,
    &__hex {
      font-size: var(--caption);
      line-height: 1.3;
    }

    &__name {
      color: var(--color-text-primary);
      font-weight: 600;
      word-break: break-all;
    }

    &__hex {
      color: var(--color-neutral-600);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
  }

  .shadows {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 20px;
  }

  .shadow-card {
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__preview {
      height: 88px;
      border-radius: 8px;
      background: var(--color-background-white);
    }

    &__label {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--color-text-primary);
      font-size: var(--caption);
      font-weight: 600;
      cursor: pointer;
      text-align: left;
    }
  }
</style>
