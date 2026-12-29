<template>
  <aside
    class="u-callout"
    :class="`-${variant}`"
    :role="variant === 'danger' || variant === 'warning' ? 'alert' : 'note'"
  >
    <div v-if="$slots.icon" class="u-callout__icon" aria-hidden="true">
      <slot name="icon" />
    </div>
    <div class="u-callout__body">
      <p v-if="title || $slots.title" class="u-callout__title">
        <slot name="title">{{ title }}</slot>
      </p>
      <div class="u-callout__content">
        <slot />
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
  export type UCalloutVariant = 'note' | 'tip' | 'warning' | 'danger';

  export interface UCalloutProps {
    variant?: UCalloutVariant;
    title?: string;
  }

  withDefaults(defineProps<UCalloutProps>(), {
    variant: 'note',
    title: undefined,
  });
</script>

<style lang="scss" scoped>
  .u-callout {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid transparent;
    border-left-width: 4px;
    border-radius: 6px;
    font-size: var(--paragraph-03, 14px);
    line-height: 1.5;

    &.-note {
      border-color: var(--color-blue-200, #bae6fd);
      border-left-color: var(--color-blue-700, #0369a1);
      background-color: var(--color-blue-50, #f0f9ff);
      color: var(--color-blue-900, #0c4a6e);
    }

    &.-tip {
      border-color: var(--color-green-200, #bcf0d1);
      border-left-color: var(--color-green-700, #047857);
      background-color: var(--color-green-50, #f3fdf4);
      color: var(--color-green-900, #064e3b);
    }

    &.-warning {
      border-color: var(--color-orange-200, #fbd38d);
      border-left-color: var(--color-orange-700, #9c4221);
      background-color: var(--color-orange-50, #fff8f1);
      color: var(--color-orange-900, #652b19);
    }

    &.-danger {
      border-color: var(--color-red-200, #ffc9c9);
      border-left-color: var(--color-red-800, #e03131);
      background-color: var(--color-red-50, #fff5f5);
      color: var(--color-red-900, #c92a2a);
    }

    &__icon {
      display: inline-flex;
      flex-shrink: 0;
      margin-top: 2px;
    }

    &__body {
      flex: 1 1 auto;
      min-width: 0;
    }

    &__title {
      margin: 0 0 4px;
      font-weight: 700;
    }

    &__content {
      :deep(p:first-child) {
        margin-top: 0;
      }

      :deep(p:last-child) {
        margin-bottom: 0;
      }
    }
  }
</style>
