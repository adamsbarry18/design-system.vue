<template>
  <button
    ref="button"
    :type="nativeType"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    :class="[
      type ? `-${type}` : '',
      size ? `-${size}` : '',
      (disabled || loading) && '-disabled',
      loading && '-loading',
      round && '-round',
      preview && '-preview',
    ]"
    class="u-button"
    :title="collapsable ? '' : title"
    @click="handleClick"
  >
    <span v-if="loading" class="u-button-spinner" aria-hidden="true" />
    <icon-base
      v-else-if="icon"
      :icon="icon"
      class="button-icon"
      :color="computedIconColor"
      :size="iconSize"
    />
    <slot />
    <div v-if="collapsable" class="label-btn">
      <span class="label-txt">{{ label || title }}</span>
    </div>
  </button>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount, type Component } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  export type UButtonVariant =
    | 'default'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'warning'
    | 'delete'
    | 'warning-hover'
    | 'text'
    | (string & {});

  export type UButtonSize = 'small' | 'large' | 'full' | (string & {});

  export interface UButtonProps {
    type?: UButtonVariant;
    nativeType?: 'button' | 'submit' | 'reset';
    size?: UButtonSize;
    round?: boolean;
    icon?: string | Component;
    iconColor?: string;
    iconSize?: number;
    disabled?: boolean;
    loading?: boolean;
    collapsable?: boolean;
    title?: string;
    label?: string;
    previewDelay?: number;
    stopPropagation?: boolean;
  }

  const props = withDefaults(defineProps<UButtonProps>(), {
    type: 'default',
    nativeType: 'button',
    size: undefined,
    round: false,
    icon: '',
    iconColor: '',
    iconSize: 30,
    disabled: false,
    loading: false,
    collapsable: false,
    title: undefined,
    label: undefined,
    previewDelay: 0,
    stopPropagation: false,
  });

  const emit = defineEmits<{
    (e: 'click', event: MouseEvent): void;
  }>();

  const preview = ref(false);
  let previewTimer: ReturnType<typeof setTimeout> | null = null;

  const computedIconColor = computed(() => {
    return props.iconColor || 'var(--text-color)';
  });

  const handleClick = (evt: MouseEvent) => {
    if (props.disabled || props.loading) return;
    if (props.stopPropagation) {
      evt.stopPropagation();
    }
    emit('click', evt);
  };

  onMounted(() => {
    if (!props.collapsable) return;
    preview.value = true;
    previewTimer = setTimeout(() => {
      preview.value = false;
      previewTimer = null;
    }, 2500 + props.previewDelay);
  });

  onBeforeUnmount(() => {
    if (previewTimer !== null) {
      clearTimeout(previewTimer);
      previewTimer = null;
    }
  });
</script>

<style lang="scss">
  @keyframes u-button-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .u-button {
    --text-color: var(--color-neutral-700);
    color: var(--text-color);
    display: inline-flex;
    position: relative;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease-in-out;
    border: 0;
    border-radius: 3px;
    cursor: pointer;
    padding: 0px 20px;
    min-width: 75px;
    min-height: 35px;
    font-size: var(--paragraph-02);
    font-weight: 600;

    .u-button-spinner {
      display: inline-block;
      width: 14px;
      height: 14px;
      margin-right: 6px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: u-button-spin 0.7s linear infinite;
    }

    &.-loading {
      cursor: progress;
    }

    &:hover {
      & > .label-btn {
        transform: scaleX(1);
      }
    }

    &.-preview {
      &.-warning-hover {
        background-color: var(--color-status-error);
      }
      & > .label-btn {
        transform: scaleX(1);
      }
      &.-default:not(.-disabled) {
        & > .label-btn {
          background-color: inherit;
          color: var(--color-neutral-100);
        }
      }
    }

    .label-btn {
      display: inline-flex;
      position: absolute;
      top: 0;
      right: 0;
      align-items: center;
      transform: scaleX(0);
      transform-origin: right top;
      transition: transform 0.2s ease-in-out;
      z-index: -3;
      margin-right: 20px;
      border-top-left-radius: 50px;
      border-bottom-left-radius: 50px;
      background-color: inherit;
      padding-right: 20px;
      padding-left: 20px;
      width: auto;
      height: 42px;

      .label-txt {
        z-index: -2;
        white-space: nowrap;
        color: var(--text-color);
      }
    }

    &.-round {
      border-radius: 50%;
      padding: 0;
      width: 40px;
      min-width: inherit;
      height: 40px;

      .el-loading-mask {
        border-radius: 50%;
        background-color: hsla(216, 38%, 95%, 0.5);
      }
    }

    &.-small {
      min-width: 65px;
      max-height: 30px;
      font-size: var(--caption);
    }

    &.-large {
      padding: 0px 30px;
      min-width: 100px;
      min-height: 45px;
      font-size: var(--paragraph-01);
    }

    &.-full {
      width: 100%;
    }

    &.-disabled {
      cursor: not-allowed;
      pointer-events: auto;
      &.-default,
      &.-primary,
      &.-secondary,
      &.-tertiary,
      &.-dashboard,
      &.-delete {
        --text-color: var(--color-button-disabled-content);
        background-color: var(--color-button-disabled-background);
        filter: none;
        &:hover {
          background-color: var(--color-button-disabled-background);
        }
      }
    }

    &.-default {
      color: var(--color-grey-900);
      background-color: var(--color-grey-100);
      border: 1px solid var(--color-grey-300);
      &:hover {
        background-color: var(--color-grey-200);
      }
      &:focus-visible {
        background-color: var(--color-grey-200);
        outline: 3px solid var(--color-grey-300);
        outline-offset: 2px;
      }
    }

    &.-primary {
      --text-color: var(--color-text-on-primary, var(--color-white));
      background-color: var(--color-primary-button-bg, var(--color-primary-700));
      &:not(.-disabled) > .label-btn {
        background-color: var(--color-primary-600);
        color: var(--color-text-on-primary, var(--color-white));
      }
      &:hover {
        background-color: var(--color-primary-button-hover, var(--color-primary-800));
      }
      &:focus-visible {
        background-color: var(--color-primary-button-hover, var(--color-primary-800));
        outline: var(--ds-focus-ring, 3px solid var(--color-primary-700));
        outline-offset: var(--ds-focus-offset, 2px);
      }
    }

    &.-secondary {
      --text-color: var(--color-neutral-700);
      border: 1px solid var(--color-secondary-button-border);
      background-color: var(--color-white);
      font-weight: 500;
      &:not(.-disabled) > .label-btn {
        border: 1px solid var(--color-secondary-button-border);
        background-color: var(--color-white);
      }
      &:hover {
        background-color: var(--color-neutral-100);
        border-color: var(--color-secondary-button-border-hover);
      }
      &:focus-visible {
        background-color: var(--color-white);
        outline: 3px solid var(--color-secondary-button-border-hover);
        outline-offset: 2px;
      }
    }

    &.-tertiary {
      --text-color: var(--color-white);
      background-color: var(--color-neutral-800);
      &:hover {
        background-color: var(--color-neutral-700);
      }
      &:focus-visible {
        background-color: var(--color-neutral-700);
        outline: 3px solid var(--color-neutral-300);
        outline-offset: 2px;
      }
    }
    &.-warning {
      --text-color: var(--color-white);
      background-color: var(--color-yellow-600);
      &:hover {
        background-color: var(--color-yellow-300);
      }
    }
    &.-delete {
      --text-color: var(--color-white);
      background-color: var(--color-status-error);
      &:hover {
        background-color: var(--color-red-400);
      }
    }

    &.-warning-hover {
      &:hover {
        background-color: var(--color-status-error);
        --text-color: var(--color-white);
      }
      &.-disabled:hover {
        background: var(--color-button-disabled-background);
        color: var(--color-button-disabled-content);
        .label-btn {
          color: var(--color-button-disabled-button);
        }
      }
    }

    &.-text {
      color: var(--color-neutral-500);
    }
  }
</style>
