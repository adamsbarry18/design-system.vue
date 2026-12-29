<template>
  <span
    class="u-chip"
    :class="[
      `-${variant}`,
      `-${size}`,
      {
        '-selected': selected,
        '-disabled': disabled,
      },
    ]"
  >
    <button
      v-if="clickable"
      type="button"
      class="u-chip__trigger"
      :disabled="disabled"
      :aria-pressed="selectable ? (selected ? 'true' : 'false') : undefined"
      @click="handleClick"
    >
      <icon-base v-if="icon" :icon="icon" :size="14" color="currentColor" />
      <slot>{{ label }}</slot>
    </button>
    <span v-else class="u-chip__content">
      <icon-base v-if="icon" :icon="icon" :size="14" color="currentColor" />
      <slot>{{ label }}</slot>
    </span>

    <button
      v-if="removable"
      type="button"
      class="u-chip__remove"
      :disabled="disabled"
      :aria-label="removeLabel || `Remove ${label || ''}`.trim()"
      @click="handleRemove"
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  </span>
</template>

<script setup lang="ts">
  import type { Component } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  export type UChipVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'error';
  export type UChipSize = 'sm' | 'md';

  export interface UChipProps {
    label?: string;
    variant?: UChipVariant;
    size?: UChipSize;
    icon?: string | Component;
    selected?: boolean;
    selectable?: boolean;
    clickable?: boolean;
    removable?: boolean;
    removeLabel?: string;
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<UChipProps>(), {
    label: '',
    variant: 'neutral',
    size: 'md',
    icon: undefined,
    selected: false,
    selectable: false,
    clickable: false,
    removable: false,
    removeLabel: undefined,
    disabled: false,
  });

  const emit = defineEmits<{
    (e: 'click', event: MouseEvent): void;
    (e: 'update:selected', value: boolean): void;
    (e: 'remove'): void;
  }>();

  function handleClick(event: MouseEvent) {
    if (props.disabled) return;
    if (props.selectable) {
      emit('update:selected', !props.selected);
    }
    emit('click', event);
  }

  function handleRemove() {
    if (props.disabled) return;
    emit('remove');
  }
</script>

<style lang="scss" scoped>
  .u-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--color-neutral-300, #d3d3d3);
    border-radius: 9999px;
    background-color: var(--color-background-light, var(--color-neutral-100));
    color: var(--color-text-primary, var(--color-neutral-900));
    font-weight: 500;
    line-height: 1.2;

    &.-sm {
      min-height: 24px;
      padding: 0 8px;
      font-size: var(--caption, 12px);
    }

    &.-md {
      min-height: 30px;
      padding: 0 12px;
      font-size: var(--paragraph-03, 14px);
    }

    &.-primary {
      border-color: var(--color-blue-700, #0369a1);
      background-color: var(--color-blue-50, #f0f9ff);
      color: var(--color-blue-900, #0c4a6e);
    }

    &.-success {
      border-color: var(--color-green-700, #047857);
      background-color: var(--color-green-50, #f3fdf4);
      color: var(--color-green-900, #064e3b);
    }

    &.-warning {
      border-color: var(--color-orange-700, #9c4221);
      background-color: var(--color-orange-50, #fff8f1);
      color: var(--color-orange-900, #652b19);
    }

    &.-error {
      border-color: var(--color-red-800, #e03131);
      background-color: var(--color-red-50, #fff5f5);
      color: var(--color-red-900, #c92a2a);
    }

    &.-selected {
      border-color: var(--color-primary-button-bg, var(--color-blue-700));
      background-color: var(--color-primary-button-bg, var(--color-blue-700));
      color: var(--color-text-on-primary, #ffffff);
    }

    &.-disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    &__content,
    &__trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    &__trigger {
      border: 0;
      border-radius: 9999px;
      background: transparent;
      padding: 0;
      color: inherit;
      font: inherit;
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
      }
    }

    &__remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      min-height: 18px;
      border: 0;
      border-radius: 9999px;
      background: transparent;
      padding: 0;
      color: inherit;
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: rgba(0, 0, 0, 0.1);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
      }
    }
  }
</style>
