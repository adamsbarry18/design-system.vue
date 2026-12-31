<template>
  <div class="u-switch" :class="{ '-active': isChecked, '-disabled': disabled }">
    <span v-if="displayBothLabels" class="false-label" :class="{ '-active': !isChecked }">
      {{ falseLabel }}
    </span>
    <button
      type="button"
      role="switch"
      class="u-switch__control"
      :class="{ 'is-checked': isChecked }"
      :aria-checked="isChecked ? 'true' : 'false'"
      :aria-label="switchAriaLabel"
      :disabled="disabled"
      @click="toggle"
    >
      <span class="u-switch__thumb" aria-hidden="true" />
    </button>
    <span v-if="!displayBothLabels && (trueLabel || falseLabel)" class="input-label">
      {{ isChecked ? trueLabel : falseLabel }}
    </span>
    <span v-if="displayBothLabels" class="true-label" :class="{ '-active': isChecked }">
      {{ trueLabel }}
    </span>
    <u-info v-if="$slots.info" :placement="infoPlacement">
      <slot name="info" />
    </u-info>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue';
  import type { Placement } from '@/lib/types';
  import UInfo from '../others/UInfo.vue';

  const props = defineProps({
    modelValue: {
      type: [Boolean, String, Number],
      default: false,
    },
    trueLabel: { type: String, default: '' },
    falseLabel: { type: String, default: '' },
    displayBothLabels: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: '' },
    infoPlacement: {
      type: String as () => Placement,
      default: 'right',
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
    (e: 'change', value: boolean): void;
  }>();

  const localValue = ref(props.modelValue);

  watch(
    () => props.modelValue,
    (newVal) => {
      localValue.value = newVal;
    }
  );

  const isChecked = computed(() => Boolean(localValue.value));
  const switchAriaLabel = computed(() => {
    if (props.ariaLabel) return props.ariaLabel;
    if (isChecked.value && props.trueLabel) return props.trueLabel;
    if (!isChecked.value && props.falseLabel) return props.falseLabel;
    return 'Toggle';
  });

  const toggle = () => {
    if (props.disabled) return;
    const next = !isChecked.value;
    localValue.value = next;
    emit('update:modelValue', next);
    emit('change', next);
  };
</script>

<style lang="scss">
  .u-switch {
    display: flex;
    align-items: center;
    padding: 8px 0;

    &__control {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
      width: 40px;
      height: 24px;
      padding: 2px;
      border: 0;
      border-radius: 16px;
      background-color: var(--color-neutral-400);
      cursor: pointer;
      transition: background-color 0.2s ease-in-out;

      &.is-checked {
        background-color: var(--color-status-success, var(--color-green-700));

        .u-switch__thumb {
          transform: translateX(16px);
        }
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
    }

    &__thumb {
      display: block;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: var(--color-white, #ffffff);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
      transition: transform 0.2s ease-in-out;
    }

    .input-label {
      margin-left: 8px;
      color: var(--color-text-primary, var(--color-neutral-800));
      font-weight: bold;
    }

    .true-label,
    .false-label {
      margin-right: 8px;
      margin-left: 8px;
      color: var(--color-text-secondary, var(--color-neutral-500));

      &.-active {
        color: var(--color-text-primary, var(--color-neutral-800));
        font-weight: bold;
      }
    }
  }
</style>
