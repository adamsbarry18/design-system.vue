<template>
  <div class="u-field" :class="{ '-error': Boolean(error), '-disabled': disabled }">
    <div v-if="label || $slots.label || hint" class="u-field__header">
      <label v-if="label || $slots.label" :for="controlId" class="u-field__label">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" class="u-field__required" aria-hidden="true">*</span>
      </label>
      <span v-if="hint" class="u-field__hint">{{ hint }}</span>
    </div>

    <div class="u-field__control">
      <slot :id="controlId" :described-by="describedBy" :invalid="Boolean(error)" />
    </div>

    <p v-if="error" :id="errorId" class="u-field__error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="helperText" :id="helperId" class="u-field__helper">
      {{ helperText }}
    </p>
  </div>
</template>

<script setup lang="ts">
  import { computed, useId } from 'vue';

  export interface UFieldProps {
    id?: string;
    label?: string;
    hint?: string;
    helperText?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<UFieldProps>(), {
    id: undefined,
    label: undefined,
    hint: undefined,
    helperText: undefined,
    error: undefined,
    required: false,
    disabled: false,
  });

  const generatedId = useId();
  const controlId = computed(() => props.id || generatedId);
  const errorId = computed(() => `${controlId.value}-error`);
  const helperId = computed(() => `${controlId.value}-helper`);

  const describedBy = computed(() => {
    if (props.error) return errorId.value;
    if (props.helperText) return helperId.value;
    return undefined;
  });
</script>

<style lang="scss" scoped>
  .u-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;

    &__header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    &__label {
      font-size: var(--paragraph-03, 14px);
      font-weight: 600;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__required {
      margin-left: 2px;
      color: var(--color-status-error, #e03131);
    }

    &__hint {
      font-size: var(--caption, 12px);
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__error,
    &__helper {
      margin: 0;
      font-size: var(--caption, 12px);
      line-height: 1.4;
    }

    &__error {
      color: var(--color-status-error, #e03131);
    }

    &__helper {
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &.-disabled {
      .u-field__label {
        color: var(--color-text-disabled, var(--color-neutral-700));
      }
    }
  }
</style>
