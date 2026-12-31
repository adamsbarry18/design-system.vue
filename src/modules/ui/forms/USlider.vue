<template>
  <div class="u-slider" :class="{ '-disabled': disabled }">
    <div class="u-slider__track-wrap">
      <input
        type="range"
        class="u-slider__input"
        :min="min"
        :max="max"
        :step="step"
        :value="numericValue"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-valuetext="`${numericValue}%`"
        :style="{ '--u-slider-progress': `${progressPercent}%` }"
        @input="onInput"
        @change="onChange"
      />
    </div>
    <div class="u-slider__marks" aria-hidden="true">
      <span>{{ formatTooltip(min) }}</span>
      <span>{{ formatTooltip(max) }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';

  const props = defineProps({
    modelValue: {
      type: [Number, Array],
      required: true,
    },
    min: {
      type: Number,
      default: 0,
    },
    max: {
      type: Number,
      default: 100,
    },
    step: {
      type: Number,
      default: 1,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    ariaLabel: {
      type: String,
      default: 'Slider',
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: number): void;
    (e: 'change', value: number): void;
  }>();

  const numericValue = computed(() => {
    const raw = Array.isArray(props.modelValue) ? Number(props.modelValue[0]) : Number(props.modelValue);
    return Number.isFinite(raw) ? raw : props.min;
  });

  const progressPercent = computed(() => {
    const range = props.max - props.min;
    if (range <= 0) return 0;
    return Math.min(100, Math.max(0, ((numericValue.value - props.min) / range) * 100));
  });

  const formatTooltip = (value: number): string => `${value}%`;

  const parseTargetValue = (event: Event): number => Number((event.target as HTMLInputElement).value);

  const onInput = (event: Event) => {
    emit('update:modelValue', parseTargetValue(event));
  };

  const onChange = (event: Event) => {
    emit('change', parseTargetValue(event));
  };
</script>

<style lang="scss">
  .u-slider {
    padding: 8px 12px;

    &__track-wrap {
      display: flex;
      align-items: center;
      min-height: 24px;
    }

    &__input {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 6px;
      border-radius: 9999px;
      background: linear-gradient(
        to right,
        var(--color-primary-button-bg, var(--color-blue-700)) var(--u-slider-progress, 0%),
        var(--color-neutral-200, #e6e6e6) var(--u-slider-progress, 0%)
      );
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }

      &::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid var(--color-primary-button-bg, var(--color-blue-700));
        background-color: var(--color-background-white, #ffffff);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        transition: transform 0.15s ease-in-out;
      }

      &:hover:not(:disabled)::-webkit-slider-thumb {
        transform: scale(1.1);
      }

      &::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid var(--color-primary-button-bg, var(--color-blue-700));
        background-color: var(--color-background-white, #ffffff);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        transition: transform 0.15s ease-in-out;
      }
    }

    &__marks {
      display: flex;
      justify-content: space-between;
      margin-top: 6px;
      font-size: var(--caption, 12px);
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
