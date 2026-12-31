<template>
  <label class="u-color-picker" :class="[`-${colorBrightness}`, { '-disabled': disabled }]">
    <span
      class="u-color-picker__swatch"
      :style="{ backgroundColor: selectedColor || 'transparent' }"
      aria-hidden="true"
    />
    <input
      type="color"
      class="u-color-picker__input"
      :value="normalizedInputValue"
      :disabled="disabled"
      :aria-label="ariaLabel"
      @input="onInput"
      @change="onChange"
    />
  </label>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { getColorContrast } from '@/libs/utils/Color';

  const props = defineProps({
    modelValue: {
      type: String,
      default: null,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    ariaLabel: {
      type: String,
      default: 'Select color',
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'change', value: string): void;
  }>();

  const selectedColor = computed(() => props.modelValue || '');
  const normalizedInputValue = computed(() => {
    const raw = (props.modelValue || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw : '#0369a1';
  });

  const colorBrightness = computed(() => getColorContrast(selectedColor.value));

  const onInput = (event: Event) => {
    emit('update:modelValue', (event.target as HTMLInputElement).value);
  };

  const onChange = (event: Event) => {
    const value = (event.target as HTMLInputElement).value;
    emit('update:modelValue', value);
    emit('change', value);
  };
</script>

<style lang="scss" scoped>
  .u-color-picker {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 2px;
    border-radius: 50%;
    box-shadow: var(--box-shadow-s);
    background-color: var(--color-background-white, #ffffff);
    cursor: pointer;

    &:has(.u-color-picker__input:focus-visible) {
      outline: var(--ds-focus-ring);
      outline-offset: var(--ds-focus-offset);
    }

    &.-disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    &__swatch {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &__input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: inherit;
    }
  }
</style>
