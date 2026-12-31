<template>
  <fieldset
    class="u-radio"
    :class="{ '-button': button, '-vertical': direction === 'column', '-disabled': disabled }"
    :disabled="disabled"
    role="radiogroup"
  >
    <label
      v-for="option in options"
      :key="String(option.value)"
      class="u-radio__item"
      :class="{
        'is-bordered': button || border,
        'is-checked': input === option.value,
        '-disabled': disabled || option.disabled,
      }"
    >
      <input
        type="radio"
        class="u-radio__native"
        :name="groupName"
        :value="option.value"
        :checked="input === option.value"
        :disabled="disabled || option.disabled"
        @change="selectOption(option.value)"
      />
      <span v-if="!button" class="u-radio__indicator" aria-hidden="true" />
      <div class="radio-content">
        <slot :name="`option-${option.value}`">
          {{ option.label || ' ' }}
        </slot>
        <span v-if="option.optionalLabel" class="optional-label">
          {{ option.optionalLabel }}
        </span>
        <u-info v-if="option.info" placement="right">
          <slot name="option-info" :option="option">
            <div>{{ option.info }}</div>
          </slot>
        </u-info>
        <div v-if="option.description" class="description">
          {{ option.description }}
        </div>
      </div>
    </label>
  </fieldset>
</template>

<script setup lang="ts">
  import { ref, useId, watch } from 'vue';
  import UInfo from '../others/UInfo.vue';

  export type URadioValue = string | number | boolean;
  export type URadioDirection = 'row' | 'column' | 'column-reverse' | 'row-reverse';

  export interface URadioOption {
    value: URadioValue;
    label?: string;
    optionalLabel?: string;
    info?: string;
    description?: string;
    disabled?: boolean;
  }

  export interface URadioProps {
    modelValue?: URadioValue;
    disabled?: boolean;
    border?: boolean;
    direction?: URadioDirection;
    button?: boolean;
    options?: URadioOption[];
  }

  const props = withDefaults(defineProps<URadioProps>(), {
    modelValue: undefined,
    disabled: false,
    border: false,
    direction: 'row',
    button: false,
    options: () => [],
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: URadioValue | undefined): void;
    (e: 'change', value: URadioValue | undefined): void;
  }>();

  const groupName = useId();
  const input = ref<URadioValue | undefined>(props.modelValue ?? undefined);

  watch(
    () => props.modelValue,
    (val) => {
      input.value = val ?? undefined;
    }
  );

  function selectOption(value: URadioValue) {
    if (props.disabled) return;
    input.value = value;
    emit('update:modelValue', value);
    emit('change', value);
  }
</script>

<style lang="scss">
  .u-radio {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0;
    padding: 0;
    border: 0;

    &.-vertical {
      flex-direction: column;
      align-items: flex-start;
    }

    &__native {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    &__item {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 75px;
      min-height: 36px;
      padding: 6px 12px;
      border-radius: 4px;
      color: var(--color-text-primary, var(--color-neutral-800));
      font-size: var(--paragraph-02);
      cursor: pointer;

      &.is-bordered {
        border: 1px solid var(--color-input-border);
        background-color: var(--color-background-white);

        &.is-checked {
          border-color: var(--color-primary-button-bg, var(--color-primary-700));
        }
      }

      &:hover:not(.-disabled) {
        .u-radio__indicator {
          border-color: var(--color-primary-button-bg, var(--color-primary-700));
        }
      }

      &:has(.u-radio__native:focus-visible) {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &.-disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
    }

    &__indicator {
      position: relative;
      flex-shrink: 0;
      width: 16px;
      height: 16px;
      border: 1.5px solid var(--color-input-border, var(--color-neutral-400));
      border-radius: 50%;
      background-color: var(--color-background-white, #ffffff);
      transition: border-color 0.15s ease-in-out;
    }

    &__item.is-checked .u-radio__indicator {
      border-color: var(--color-primary-button-bg, var(--color-primary-700));

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: var(--color-primary-button-bg, var(--color-primary-700));
        transform: translate(-50%, -50%);
      }
    }

    &.-button {
      .u-radio__item {
        justify-content: center;
        margin-right: 12px;
        padding: 0 25px;
        min-height: 40px;
        box-shadow: 0 1px 4px 0 rgba(47, 50, 76, 0.14);
        background-color: var(--color-background-white);
        text-align: center;
        font-weight: 700;

        &:hover:not(.is-checked):not(.-disabled) {
          background-color: var(--color-background-light, var(--color-neutral-100));
        }

        &.is-checked {
          border: 1px solid var(--color-primary-button-bg, var(--color-primary-700));
          background-color: var(--color-primary-button-bg, var(--color-primary-700));
          color: var(--color-text-on-primary, var(--color-white));
        }

        &.-disabled:not(.is-checked) {
          border: none;
          box-shadow: none;
          background: var(--color-input-disabled-background);
          color: var(--color-input-disabled-border);
        }
      }
    }

    .radio-content {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    span.optional-label {
      color: var(--color-text-secondary, var(--color-neutral-500));
      font-style: italic;
    }

    .description {
      width: 100%;
      font-size: var(--paragraph-03);
      font-weight: 500;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
