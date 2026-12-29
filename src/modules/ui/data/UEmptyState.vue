<template>
  <div class="u-empty-state" :class="{ '-compact': compact }" role="status" aria-live="polite">
    <div v-if="$slots.icon || icon" class="u-empty-state__icon" aria-hidden="true">
      <slot name="icon">
        <icon-base v-if="icon" :icon="icon" :size="compact ? 36 : 48" color="var(--color-text-secondary)" />
      </slot>
    </div>
    <h3 v-if="title || $slots.title" class="u-empty-state__title">
      <slot name="title">{{ title }}</slot>
    </h3>
    <p v-if="description || $slots.description" class="u-empty-state__description">
      <slot name="description">{{ description }}</slot>
    </p>
    <div v-if="$slots.actions" class="u-empty-state__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { Component } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  export interface UEmptyStateProps {
    title?: string;
    description?: string;
    icon?: string | Component;
    compact?: boolean;
  }

  withDefaults(defineProps<UEmptyStateProps>(), {
    title: undefined,
    description: undefined,
    icon: undefined,
    compact: false,
  });
</script>

<style lang="scss" scoped>
  .u-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 40px 24px;
    border-radius: 6px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));

    &.-compact {
      padding: 24px 16px;
    }

    &__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
      padding: 12px;
      border-radius: 9999px;
      background-color: var(--color-background-light, var(--color-neutral-100));
    }

    &__title {
      margin: 0 0 8px;
      font-size: var(--heading-04, 19px);
      font-weight: 700;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__description {
      margin: 0;
      max-width: 460px;
      font-size: var(--paragraph-03, 14px);
      line-height: 1.5;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 20px;
    }
  }
</style>
