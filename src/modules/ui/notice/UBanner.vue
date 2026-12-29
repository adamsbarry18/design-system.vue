<template>
  <div
    v-if="!dismissed"
    class="u-banner"
    :class="`-${variant}`"
    :role="variant === 'error' || variant === 'warning' ? 'alert' : 'status'"
    :aria-live="variant === 'error' || variant === 'warning' ? 'assertive' : 'polite'"
  >
    <div v-if="$slots.icon" class="u-banner__icon" aria-hidden="true">
      <slot name="icon" />
    </div>

    <div class="u-banner__content">
      <strong v-if="title || $slots.title" class="u-banner__title">
        <slot name="title">{{ title }}</slot>
      </strong>
      <span class="u-banner__message">
        <slot>{{ message }}</slot>
      </span>
    </div>

    <div v-if="$slots.actions" class="u-banner__actions">
      <slot name="actions" />
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="u-banner__close"
      :aria-label="closeLabel || dsT('commons.close')"
      @click="onDismiss"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { dsT } from '@/lib/i18n';

  export type UBannerVariant = 'info' | 'success' | 'warning' | 'error';

  export interface UBannerProps {
    variant?: UBannerVariant;
    title?: string;
    message?: string;
    dismissible?: boolean;
    closeLabel?: string;
  }

  withDefaults(defineProps<UBannerProps>(), {
    variant: 'info',
    title: undefined,
    message: undefined,
    dismissible: false,
    closeLabel: undefined,
  });

  const emit = defineEmits<{
    (e: 'dismiss'): void;
  }>();

  const dismissed = ref(false);

  function onDismiss() {
    dismissed.value = true;
    emit('dismiss');
  }
</script>

<style lang="scss" scoped>
  .u-banner {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
    padding: 12px 16px;
    border-radius: 4px;
    border-left: 4px solid transparent;
    font-size: var(--paragraph-03, 14px);
    line-height: 1.45;

    &.-info {
      background-color: var(--color-blue-50, #f0f9ff);
      border-left-color: var(--color-blue-700, #0369a1);
      color: var(--color-blue-900, #0c4a6e);
    }

    &.-success {
      background-color: var(--color-green-50, #f3fdf4);
      border-left-color: var(--color-green-700, #047857);
      color: var(--color-green-900, #064e3b);
    }

    &.-warning {
      background-color: var(--color-orange-50, #fff8f1);
      border-left-color: var(--color-orange-700, #9c4221);
      color: var(--color-orange-900, #652b19);
    }

    &.-error {
      background-color: var(--color-red-50, #fff5f5);
      border-left-color: var(--color-red-800, #e03131);
      color: var(--color-red-900, #c92a2a);
    }

    &__icon {
      display: inline-flex;
      flex-shrink: 0;
    }

    &__content {
      flex: 1 1 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 6px;
    }

    &__title {
      font-weight: 700;
    }

    &__actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    &__close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      min-width: 28px;
      min-height: 28px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: inherit;
      cursor: pointer;

      &:hover {
        background-color: rgba(0, 0, 0, 0.08);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }
  }
</style>
