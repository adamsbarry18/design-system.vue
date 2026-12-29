<template>
  <span v-if="keys && keys.length > 0" class="u-kbd-group">
    <template v-for="(keyLabel, index) in keys" :key="`${keyLabel}-${index}`">
      <kbd class="u-kbd" :class="`-${size}`">{{ keyLabel }}</kbd>
      <span v-if="index < keys.length - 1" class="u-kbd-sep" aria-hidden="true">{{ separator }}</span>
    </template>
  </span>
  <kbd v-else class="u-kbd" :class="`-${size}`">
    <slot />
  </kbd>
</template>

<script setup lang="ts">
  export type UKbdSize = 'sm' | 'md' | 'lg';

  export interface UKbdProps {
    keys?: string[];
    separator?: string;
    size?: UKbdSize;
  }

  withDefaults(defineProps<UKbdProps>(), {
    keys: undefined,
    separator: '+',
    size: 'md',
  });
</script>

<style lang="scss" scoped>
  .u-kbd-group {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .u-kbd-sep {
    font-size: var(--caption, 12px);
    color: var(--color-text-secondary, var(--color-neutral-700));
  }

  .u-kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    padding: 2px 6px;
    border: 1px solid var(--color-neutral-300, #d3d3d3);
    border-bottom-width: 2px;
    border-radius: 4px;
    background-color: var(--color-background-light, var(--color-neutral-100));
    color: var(--color-text-primary, var(--color-neutral-900));
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 600;
    line-height: 1.2;

    &.-sm {
      font-size: 10px;
      padding: 1px 4px;
    }

    &.-md {
      font-size: 12px;
      padding: 2px 6px;
    }

    &.-lg {
      font-size: 14px;
      padding: 4px 8px;
    }
  }
</style>
