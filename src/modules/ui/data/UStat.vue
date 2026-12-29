<template>
  <div class="u-stat" :class="{ '-bordered': bordered }">
    <div class="u-stat__header">
      <span class="u-stat__label">{{ label }}</span>
      <span v-if="$slots.icon" class="u-stat__icon" aria-hidden="true">
        <slot name="icon" />
      </span>
    </div>
    <div class="u-stat__value-row">
      <span class="u-stat__value">{{ value }}</span>
      <span v-if="delta" class="u-stat__delta" :class="`-${trend}`">
        <span aria-hidden="true">{{ trendSymbol }}</span>
        {{ delta }}
      </span>
    </div>
    <p v-if="helperText" class="u-stat__helper">{{ helperText }}</p>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  export type UStatTrend = 'positive' | 'negative' | 'neutral';

  export interface UStatProps {
    label: string;
    value: string | number;
    delta?: string;
    trend?: UStatTrend;
    helperText?: string;
    bordered?: boolean;
  }

  const props = withDefaults(defineProps<UStatProps>(), {
    delta: undefined,
    trend: 'neutral',
    helperText: undefined,
    bordered: true,
  });

  const trendSymbol = computed(() => {
    if (props.trend === 'positive') return '↑';
    if (props.trend === 'negative') return '↓';
    return '→';
  });
</script>

<style lang="scss" scoped>
  .u-stat {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px 20px;
    border-radius: 6px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));

    &.-bordered {
      border: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    &__label {
      font-size: var(--paragraph-03, 14px);
      font-weight: 500;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__icon {
      display: inline-flex;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__value-row {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 10px;
    }

    &__value {
      font-size: var(--heading-02, 28px);
      font-weight: 700;
      line-height: 1.2;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__delta {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: var(--caption, 12px);
      font-weight: 600;

      &.-positive {
        background-color: var(--color-green-50, #f3fdf4);
        color: var(--color-green-800, #065f46);
      }

      &.-negative {
        background-color: var(--color-red-50, #fff5f5);
        color: var(--color-red-900, #c92a2a);
      }

      &.-neutral {
        background-color: var(--color-background-light, var(--color-neutral-100));
        color: var(--color-text-secondary, var(--color-neutral-700));
      }
    }

    &__helper {
      margin: 0;
      font-size: var(--caption, 12px);
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
