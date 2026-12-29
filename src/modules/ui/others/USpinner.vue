<template>
  <span class="u-spinner" :class="`-${size}`" role="status" aria-live="polite">
    <span class="u-spinner__circle" :style="{ color }" aria-hidden="true" />
    <span class="u-spinner__sr-only">{{ computedLabel }}</span>
  </span>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { dsT } from '@/lib/i18n';

  export type USpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  export interface USpinnerProps {
    size?: USpinnerSize;
    color?: string;
    label?: string;
  }

  const props = withDefaults(defineProps<USpinnerProps>(), {
    size: 'md',
    color: 'var(--color-primary-button-bg, var(--color-blue-700))',
    label: undefined,
  });

  const computedLabel = computed(() => props.label || dsT('commons.loading'));
</script>

<style lang="scss" scoped>
  @keyframes u-spinner-rotate {
    to {
      transform: rotate(360deg);
    }
  }

  .u-spinner {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    &__circle {
      display: inline-block;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 9999px;
      animation: u-spinner-rotate 0.75s linear infinite;
    }

    &.-xs .u-spinner__circle {
      width: 12px;
      height: 12px;
      border-width: 1.5px;
    }

    &.-sm .u-spinner__circle {
      width: 16px;
      height: 16px;
    }

    &.-md .u-spinner__circle {
      width: 24px;
      height: 24px;
      border-width: 2.5px;
    }

    &.-lg .u-spinner__circle {
      width: 36px;
      height: 36px;
      border-width: 3px;
    }

    &.-xl .u-spinner__circle {
      width: 48px;
      height: 48px;
      border-width: 4px;
    }

    &__sr-only {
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
  }

  @media (prefers-reduced-motion: reduce) {
    .u-spinner__circle {
      animation: none;
      border-right-color: currentColor;
      opacity: 0.7;
    }
  }
</style>
