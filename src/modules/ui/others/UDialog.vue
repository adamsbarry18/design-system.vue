<template>
  <teleport to="body">
    <div v-if="isVisible" class="u-dialog-backdrop" @mousedown="onBackdropMouseDown" @keydown.esc="onEscape">
      <div
        ref="dialogRef"
        role="dialog"
        aria-modal="true"
        :aria-label="ariaLabel"
        tabindex="-1"
        :class="[
          'u-dialog',
          customClass,
          {
            '-closable': closable,
            '-has-left-panel': !!$slots['left-panel'],
            '-with-outside-icon': closable && closeIconOutside,
          },
        ]"
      >
        <div
          v-if="$slots['left-panel']"
          class="u-dialog-left-panel"
          :style="{
            height: height,
            'max-height': maxHeight,
          }"
        >
          <slot name="left-panel" />
        </div>
        <div
          class="u-dialog-body"
          :style="{
            width: width,
            height: height,
            'max-width': maxWidth,
            'max-height': maxHeight,
          }"
        >
          <button
            v-if="closable && !closeIconOutside"
            type="button"
            class="u-dialog-close u-dialog-icon-btn -button-like"
            :aria-label="$t('commons.form.cancel')"
            @click.stop="closeDialog"
          >
            <icon-base icon="icon-cross" size="24" color="var(--color-neutral-700)" />
          </button>
          <button
            v-if="hasBackButton"
            type="button"
            class="u-dialog-back u-dialog-icon-btn -button-like"
            :title="$t('commons.form.back')"
            :aria-label="$t('commons.form.back')"
            @click.stop="onBack"
          >
            <icon-base icon="icon-arrow-back" size="24" color="var(--color-neutral-700)" />
          </button>
          <u-help-button v-if="$slots.help" class="u-dialog-help">
            <slot name="help" />
          </u-help-button>
          <div v-if="$slots.title" class="u-dialog-header">
            <slot name="title" class="u-dialog-title" />
          </div>
          <div class="u-dialog-content">
            <slot />
          </div>
          <div v-if="$slots.footer" class="u-dialog-footer">
            <slot name="footer" />
          </div>
        </div>
        <button
          v-if="closable && closeIconOutside"
          type="button"
          class="u-dialog-close-outside u-dialog-icon-btn"
          :aria-label="$t('commons.form.cancel')"
          @click="closeDialog"
        >
          <icon-base color="var(--color-neutral-700)" icon="icon-cross" size="24" />
        </button>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
  import { ref, computed, watch, nextTick, onBeforeUnmount, type PropType } from 'vue';
  import IconBase from '../icons/IconBase.vue';
  import UHelpButton from './UHelpButton.vue';

  const props = defineProps({
    visible: {
      type: Boolean,
      default: false,
    },
    closable: {
      type: Boolean,
      default: false,
    },
    closeIconOutside: {
      type: Boolean,
      default: false,
    },
    closeOnClickOutside: {
      type: Boolean,
      default: true,
    },
    hasBackButton: {
      type: Boolean,
      default: false,
    },
    customClass: {
      type: String,
      default: '',
    },
    beforeClose: {
      type: Function as PropType<() => void>,
    },
    width: {
      type: String,
      default: '600px',
    },
    height: {
      type: String,
      default: '400px',
    },
    maxHeight: {
      type: String,
    },
    maxWidth: {
      type: String,
    },
    ariaLabel: {
      type: String,
      default: 'Dialog',
    },
  });

  const emit = defineEmits(['update:visible', 'opened', 'close', 'back']);

  const isVisible = ref(props.visible);
  const dialogRef = ref<HTMLElement | null>(null);
  let previousFocus: HTMLElement | null = null;

  watch(
    () => props.visible,
    async (newValue) => {
      isVisible.value = newValue;
      if (newValue) {
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        await nextTick();
        dialogRef.value?.focus();
        emit('opened');
      } else {
        emit('close');
        previousFocus?.focus();
        previousFocus = null;
      }
    }
  );

  onBeforeUnmount(() => {
    previousFocus?.focus();
    previousFocus = null;
  });

  const customClass = computed(() => props.customClass);

  const closeDialog = () => {
    if (props.beforeClose) {
      props.beforeClose();
    } else {
      isVisible.value = false;
      emit('update:visible', false);
      emit('close');
    }
  };

  const onBack = () => {
    emit('back');
  };

  const onBackdropMouseDown = (event: MouseEvent) => {
    if (props.closable && props.closeOnClickOutside && event.target === event.currentTarget) {
      closeDialog();
    }
  };

  const onEscape = () => {
    if (props.closable) {
      closeDialog();
    }
  };
</script>

<style lang="scss">
  .u-dialog-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.45);
    padding: 16px;
  }

  .u-dialog {
    position: relative;
    display: flex;
    align-items: stretch;
    justify-content: center;
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 32px);
    border-radius: 7px;
    box-shadow: var(--box-shadow-xl);
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-800));
    text-align: center;
    outline: none;

    &.-with-outside-icon {
      padding-top: calc(40px / 2);
    }

    &.-has-left-panel {
      background-color: var(--color-background-light);
    }

    .u-dialog-body {
      display: flex;
      position: relative;
      flex-direction: column;
      flex-grow: 1;
      max-width: 100%;
      word-break: normal;
      color: var(--color-text-primary, var(--color-neutral-800));
      font-size: var(--paragraph-01);

      .u-dialog-header {
        border-radius: 5px 5px 0 0;
        background-color: var(--color-background-light);
        padding: 20px 0;
      }

      .u-dialog-content {
        flex-grow: 1;
        padding: 20px;
        overflow: auto;
      }

      .u-dialog-footer {
        padding: 20px 0;
      }

      .u-dialog-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 0;
        background: transparent;
        cursor: pointer;
        padding: 4px;
        min-width: 24px;
        min-height: 24px;
        border-radius: 4px;

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: var(--ds-focus-offset);
        }
      }

      .u-dialog-close {
        position: absolute;
        top: 17px;
        right: 16px;
        user-select: none;
        z-index: 100;
      }

      .u-dialog-back {
        position: absolute;
        top: 17px;
        left: 16px;
        user-select: none;
      }

      .u-dialog-help {
        position: absolute;
        top: 11px;
        right: 45px;
        user-select: none;
        text-align: left;
      }
    }

    .u-dialog-left-panel {
      z-index: 3;
      border-radius: 5px 0 0 5px;
      border: 1px solid var(--color-neutral-300);
      background-color: var(--color-background-white);
      padding: 20px;
    }

    .u-dialog-close-outside {
      align-items: center;
      background-color: var(--color-background-white);
      border-radius: 40px;
      border: 1px solid var(--color-neutral-300);
      cursor: pointer;
      z-index: 4;
      display: flex;
      height: 40px;
      justify-content: center;
      width: 40px;
      position: absolute;
      right: calc(-1 * 40px / 2);
      top: calc(-1 * 40px / 2);

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }
  }
</style>
