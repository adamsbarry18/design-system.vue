<template>
  <div
    v-if="variant === 'text' && lines > 1"
    class="u-skeleton-group"
    aria-hidden="true"
    role="presentation"
  >
    <span
      v-for="line in lines"
      :key="line"
      class="u-skeleton -text"
      :class="{ '-animated': animated }"
      :style="{
        width: line === lines ? lastLineWidth : width,
        height,
      }"
    />
  </div>
  <span
    v-else
    class="u-skeleton"
    :class="[`-${variant}`, { '-animated': animated }]"
    :style="{ width, height }"
    aria-hidden="true"
    role="presentation"
  />
</template>

<script setup lang="ts">
  export type USkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded';

  export interface USkeletonProps {
    variant?: USkeletonVariant;
    width?: string;
    height?: string;
    lines?: number;
    lastLineWidth?: string;
    animated?: boolean;
  }

  withDefaults(defineProps<USkeletonProps>(), {
    variant: 'text',
    width: '100%',
    height: undefined,
    lines: 1,
    lastLineWidth: '70%',
    animated: true,
  });
</script>

<style lang="scss" scoped>
  @keyframes u-skeleton-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.45;
    }
  }

  .u-skeleton-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .u-skeleton {
    display: block;
    background-color: var(--color-neutral-200, #e6e6e6);

    &.-animated {
      animation: u-skeleton-pulse 1.5s ease-in-out infinite;
    }

    &.-text {
      height: 14px;
      border-radius: 4px;
    }

    &.-circular {
      border-radius: 9999px;
      width: 40px;
      height: 40px;
    }

    &.-rectangular {
      border-radius: 0;
      height: 120px;
    }

    &.-rounded {
      border-radius: 6px;
      height: 120px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .u-skeleton.-animated {
      animation: none;
    }
  }
</style>
