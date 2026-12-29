<template>
  <div class="u-textarea" :class="{ '-disabled': disabled, '-error': Boolean(error) }">
    <label v-if="label" :for="controlId" class="u-textarea__label">
      {{ label }}
      <span v-if="required" class="u-textarea__required" aria-hidden="true">*</span>
    </label>

    <textarea
      :id="controlId"
      ref="textareaRef"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows"
      :maxlength="maxlength"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      class="u-textarea__control"
      :class="{ '-auto-resize': autoResize }"
      @input="handleInput"
      @change="handleChange"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
    />

    <div v-if="error || helperText || showCount" class="u-textarea__footer">
      <p v-if="error" :id="errorId" class="u-textarea__error" role="alert">
        {{ error }}
      </p>
      <p v-else-if="helperText" :id="helperId" class="u-textarea__helper">
        {{ helperText }}
      </p>
      <span v-if="showCount" class="u-textarea__count" aria-live="polite">
        {{ currentLength }}{{ maxlength ? ` / ${maxlength}` : '' }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, useId, watch } from 'vue';

  export interface UTextareaProps {
    modelValue?: string;
    id?: string;
    name?: string;
    label?: string;
    placeholder?: string;
    helperText?: string;
    error?: string;
    rows?: number;
    maxlength?: number;
    showCount?: boolean;
    autoResize?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
  }

  const props = withDefaults(defineProps<UTextareaProps>(), {
    modelValue: '',
    id: undefined,
    name: undefined,
    label: undefined,
    placeholder: '',
    helperText: undefined,
    error: undefined,
    rows: 4,
    maxlength: undefined,
    showCount: false,
    autoResize: false,
    disabled: false,
    readonly: false,
    required: false,
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'change', value: string): void;
    (e: 'focus', event: FocusEvent): void;
    (e: 'blur', event: FocusEvent): void;
  }>();

  const generatedId = useId();
  const textareaRef = ref<HTMLTextAreaElement | null>(null);

  const controlId = computed(() => props.id || generatedId);
  const errorId = computed(() => `${controlId.value}-error`);
  const helperId = computed(() => `${controlId.value}-helper`);
  const currentLength = computed(() => props.modelValue?.length ?? 0);

  const describedBy = computed(() => {
    if (props.error) return errorId.value;
    if (props.helperText) return helperId.value;
    return undefined;
  });

  function resizeTextarea() {
    if (!props.autoResize || !textareaRef.value) return;
    textareaRef.value.style.height = 'auto';
    textareaRef.value.style.height = `${textareaRef.value.scrollHeight}px`;
  }

  function handleInput(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    emit('update:modelValue', target.value);
    resizeTextarea();
  }

  function handleChange(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    emit('change', target.value);
  }

  watch(
    () => props.modelValue,
    () => {
      nextTick(resizeTextarea);
    }
  );

  onMounted(() => {
    resizeTextarea();
  });

  defineExpose({
    focus: () => textareaRef.value?.focus(),
    blur: () => textareaRef.value?.blur(),
  });
</script>

<style lang="scss" scoped>
  .u-textarea {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;

    &__label {
      font-size: var(--paragraph-03, 14px);
      font-weight: 600;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__required {
      color: var(--color-status-error, #e03131);
      margin-left: 2px;
    }

    &__control {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 12px;
      border: 1px solid var(--color-input-border, var(--color-neutral-400));
      border-radius: 4px;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font-family: inherit;
      font-size: var(--paragraph-03, 14px);
      line-height: 1.5;
      resize: vertical;
      transition: border-color 0.15s ease-in-out;

      &::placeholder {
        color: var(--color-text-placeholder, var(--color-neutral-600));
      }

      &:hover:not(:disabled) {
        border-color: var(--color-input-border-hover, var(--color-neutral-500));
      }

      &:focus-visible {
        border-color: var(--color-primary-button-bg, var(--color-blue-700));
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        background-color: var(--color-input-disabled-background, var(--color-neutral-100));
        border-color: var(--color-input-disabled-border, var(--color-neutral-200));
        color: var(--color-text-disabled, var(--color-neutral-700));
      }

      &.-auto-resize {
        resize: none;
        overflow: hidden;
      }
    }

    &.-error {
      .u-textarea__control {
        border-color: var(--color-status-error, #e03131);
      }
    }

    &__footer {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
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

    &__count {
      margin-left: auto;
      font-size: var(--caption, 12px);
      color: var(--color-text-secondary, var(--color-neutral-700));
      white-space: nowrap;
    }
  }
</style>
