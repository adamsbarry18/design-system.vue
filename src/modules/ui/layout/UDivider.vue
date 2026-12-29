<template>
  <div
    class="u-divider"
    :class="[
      `-${orientation}`,
      `-${variant}`,
      hasLabel && orientation === 'horizontal' ? `-label-${labelPosition}` : '',
    ]"
    role="separator"
    :aria-orientation="orientation"
  >
    <span v-if="hasLabel && orientation === 'horizontal'" class="u-divider__label">
      <slot>{{ label }}</slot>
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed, useSlots } from 'vue';

  export type UDividerOrientation = 'horizontal' | 'vertical';
  export type UDividerVariant = 'solid' | 'dashed' | 'dotted';
  export type UDividerLabelPosition = 'left' | 'center' | 'right';

  export interface UDividerProps {
    orientation?: UDividerOrientation;
    variant?: UDividerVariant;
    label?: string;
    labelPosition?: UDividerLabelPosition;
  }

  const props = withDefaults(defineProps<UDividerProps>(), {
    orientation: 'horizontal',
    variant: 'solid',
    label: undefined,
    labelPosition: 'center',
  });

  const slots = useSlots();
  const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.default));
</script>

<style lang="scss" scoped>
  .u-divider {
    --ds-divider-color: var(--color-neutral-300, #d3d3d3);
    --ds-divider-style: solid;

    &.-dashed {
      --ds-divider-style: dashed;
    }

    &.-dotted {
      --ds-divider-style: dotted;
    }

    &.-horizontal {
      display: flex;
      align-items: center;
      width: 100%;
      margin: 16px 0;

      &::before,
      &::after {
        content: '';
        flex: 1 1 auto;
        border-top: 1px var(--ds-divider-style) var(--ds-divider-color);
      }

      &.-label-left::before {
        flex: 0 0 24px;
      }

      &.-label-right::after {
        flex: 0 0 24px;
      }
    }

    &.-vertical {
      display: inline-block;
      width: 0;
      min-height: 1em;
      height: 100%;
      margin: 0 12px;
      vertical-align: middle;
      border-left: 1px var(--ds-divider-style) var(--ds-divider-color);
    }

    &__label {
      padding: 0 12px;
      font-size: var(--caption, 12px);
      font-weight: 500;
      color: var(--color-text-secondary, var(--color-neutral-700));
      white-space: nowrap;
    }
  }
</style>
