<template>
  <div class="password-input-wrapper">
    <label v-if="label || $slots.label" :for="inputId" class="password-label-wrapper">
      <span v-if="label">{{ label }}</span>
      <slot name="label" />
    </label>
    <div
      class="u-password-input"
      :class="{
        '-disabled': disabled,
        '-error': error,
      }"
    >
      <input
        :id="inputId"
        v-model="localValue"
        :class="{
          '-show': isVisible,
          '-disabled': disabled,
        }"
        class="main-input"
        :type="isVisible ? 'text' : 'password'"
        :disabled="disabled"
        :autocomplete="autocomplete"
        :aria-invalid="hasError ? 'true' : undefined"
        :aria-describedby="hasError && errorMessage ? errorId : undefined"
        @input="handleInput"
        @blur="handleBlur"
      />
      <button
        type="button"
        class="show-btn"
        :disabled="disabled"
        :aria-label="isVisible ? 'Hide password' : 'Show password'"
        :aria-pressed="isVisible ? 'true' : 'false'"
        @click="toggleVisibility"
      >
        <icon-base
          class="icon-view"
          :icon="isVisible ? 'icon-view' : 'icon-hide'"
          :color="isVisible ? 'var(--color-neutral-800)' : 'var(--color-neutral-500)'"
          size="20"
        />
      </button>
    </div>
    <div
      v-if="showProgress"
      class="password-progress"
      role="progressbar"
      :aria-valuenow="percentage"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Password strength"
    >
      <div
        class="password-progress__bar"
        :style="{
          width: `${percentage}%`,
          backgroundColor: activeProgressColor,
        }"
      />
    </div>
    <transition name="error-text">
      <span v-if="hasError" :id="errorId" class="error-msg" role="alert">{{ errorMessage }}</span>
    </transition>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch, onMounted, useId, type PropType } from 'vue';
  import { debounce } from '@/libs/utils/Debounce';
  import IconBase from '../icons/IconBase.vue';

  const props = defineProps({
    modelValue: {
      type: String,
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    progress: {
      type: Boolean,
      default: false,
    },
    autocomplete: {
      type: String,
      default: 'new-password',
    },
    rules: {
      type: Array as PropType<((value: string) => number)[]>,
      default: () => [],
    },
    error: {
      type: [Boolean, String],
      default: false,
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'change', value: string): void;
    (e: 'blur', value: string): void;
  }>();

  const DEBOUNCE_TIME = 250;
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const isVisible = ref(false);
  const localValue = ref(props.modelValue);
  const percentage = ref(0);
  const hasError = computed(() => Boolean(props.error));
  const errorMessage = computed(() => (typeof props.error === 'string' ? props.error : ''));
  const showProgress = computed(() => !props.disabled && props.progress);

  const activeProgressColor = computed(() => {
    if (percentage.value <= 33) return 'var(--color-status-error, #e03131)';
    if (percentage.value <= 66) return 'var(--color-status-warning, #9c4221)';
    return 'var(--color-status-success, #047857)';
  });

  const validatePassword = (value: string) => {
    let score = 0;
    for (const rule of props.rules) {
      score += rule(value);
    }
    percentage.value = Math.min(score, 100);
  };

  const validateInputDebouncer = debounce(() => {
    validatePassword(localValue.value);
  }, DEBOUNCE_TIME);

  const toggleVisibility = () => {
    if (!props.disabled) {
      isVisible.value = !isVisible.value;
    }
  };

  const handleInput = (event: Event) => {
    const value = (event.target as HTMLInputElement).value;
    localValue.value = value;
    emit('update:modelValue', value);
    emit('change', value);
    validateInputDebouncer();
  };

  const handleBlur = (event: Event) => {
    emit('blur', (event.target as HTMLInputElement).value);
  };

  watch(
    () => props.modelValue,
    (value) => {
      localValue.value = value;
      validatePassword(value);
    }
  );

  onMounted(() => {
    if (props.rules.length && localValue.value) {
      validatePassword(localValue.value);
    }
  });
</script>
<style lang="scss">
  .password-input-wrapper {
    position: relative;
    width: 100%;

    .password-label-wrapper {
      display: block;
      position: relative;
      margin-bottom: 5px;
      font-weight: 600;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    .u-password-input {
      display: flex;
      position: relative;
      align-items: center;
      z-index: 1;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-background-white);
      height: 40px;
      transition: border-color 0.2s;

      &.-error {
        border: solid 1px var(--color-status-error);
      }

      &:hover {
        border-color: var(--color-input-border-hover);
      }

      &:focus-within {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
        caret-color: var(--color-neutral-800);
      }

      .main-input {
        outline: none;
        border: none;
        background-color: unset;
        padding-left: 16px;
        width: 100%;
        line-height: normal;
        font-size: var(--paragraph-02);
        color: var(--color-text-primary, var(--color-neutral-900));

        &::placeholder {
          opacity: 0.5;
        }

        &.-disabled {
          color: var(--color-text-disabled, var(--color-neutral-600));
        }
      }

      .show-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        z-index: 1;
        margin-right: 4px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        cursor: pointer;
        padding: 6px;
        min-width: 32px;
        min-height: 32px;

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: var(--ds-focus-offset);
        }

        &:disabled {
          cursor: not-allowed;
        }
      }
    }

    .password-progress {
      width: 100%;
      height: 4px;
      margin-top: 4px;
      border-radius: 9999px;
      background-color: var(--color-neutral-200, #e6e6e6);
      overflow: hidden;

      &__bar {
        height: 100%;
        border-radius: 9999px;
        transition:
          width 0.2s ease-in-out,
          background-color 0.2s ease-in-out;
      }
    }

    .error-msg {
      display: block;
      margin-top: 4px;
      color: var(--color-status-error);
      font-size: var(--paragraph-03);
    }

    .error-text-enter-active {
      animation: error-txt 0.2s ease-in-out;
    }
  }
</style>
