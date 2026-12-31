<template>
  <div
    class="u-rate"
    :class="[`-${size}`, { '-disabled': disabled }]"
    role="radiogroup"
    :aria-label="ariaLabel"
    @mouseleave="hoveredValue = 0"
  >
    <button
      v-for="star in max"
      :key="star"
      type="button"
      role="radio"
      class="u-rate__star"
      :class="{ '-active': star <= displayValue }"
      :aria-checked="star === internalValue ? 'true' : 'false'"
      :aria-label="`${star} / ${max}`"
      :disabled="disabled"
      :tabindex="isFocusable(star) ? 0 : -1"
      @mouseenter="!disabled && (hoveredValue = star)"
      @click="selectValue(star)"
      @keydown="onKeydown($event, star)"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </svg>
    </button>
    <span v-if="showScore" class="u-rate__score" :style="textColor ? { color: textColor } : undefined">
      {{ formattedScore }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  const props = defineProps({
    modelValue: {
      type: Number,
      default: 0,
    },
    max: {
      type: Number,
      default: 5,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    showScore: {
      type: Boolean,
      default: false,
    },
    textColor: {
      type: String,
      default: '',
    },
    scoreTemplate: {
      type: String,
      default: '{value}',
    },
    size: {
      type: String as () => 'large' | 'default' | 'small',
      default: 'default',
    },
    ariaLabel: {
      type: String,
      default: 'Rating',
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: number): void;
    (e: 'change', value: number): void;
  }>();

  const internalValue = ref(props.modelValue);
  const hoveredValue = ref(0);

  watch(
    () => props.modelValue,
    (newValue) => {
      internalValue.value = newValue;
    }
  );

  const displayValue = computed(() => hoveredValue.value || internalValue.value);
  const formattedScore = computed(() => props.scoreTemplate.replace('{value}', String(internalValue.value)));

  const isFocusable = (star: number) =>
    internalValue.value === 0 ? star === 1 : star === internalValue.value;

  const selectValue = (value: number) => {
    if (props.disabled) return;
    const clamped = Math.min(props.max, Math.max(0, value));
    internalValue.value = clamped;
    emit('update:modelValue', clamped);
    emit('change', clamped);
  };

  const onKeydown = (event: KeyboardEvent, currentStar: number) => {
    if (props.disabled) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectValue(Math.min(props.max, currentStar + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectValue(Math.max(1, currentStar - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectValue(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectValue(props.max);
    }
  };
</script>

<style scoped lang="scss">
  .u-rate {
    display: inline-flex;
    align-items: center;
    gap: 4px;

    &__star {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      border: 0;
      border-radius: 3px;
      background: transparent;
      color: var(--color-neutral-300, #d3d3d3);
      cursor: pointer;
      transition:
        color 0.15s ease-in-out,
        transform 0.15s ease-in-out;

      svg {
        width: 20px;
        height: 20px;
      }

      &.-active {
        color: var(--color-yellow-500, #f0b429);
      }

      &:hover:not(:disabled) {
        transform: scale(1.1);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.7;
      }
    }

    &.-small {
      .u-rate__star svg {
        width: 16px;
        height: 16px;
      }
    }

    &.-large {
      .u-rate__star svg {
        width: 24px;
        height: 24px;
      }
    }

    &__score {
      margin-left: 6px;
      font-size: var(--paragraph-03, 14px);
      font-weight: 500;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
