<template>
  <teleport to="body" :disabled="!teleport">
    <div v-if="modelValue" class="u-drawer-root" @keydown.esc="onEscape">
      <div class="u-drawer-backdrop" aria-hidden="true" @click="onBackdropClick" />
      <section
        ref="panelRef"
        class="u-drawer"
        :class="`-${placement}`"
        :style="panelStyle"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="title || $slots.title ? titleId : undefined"
        :aria-label="!title && !$slots.title ? ariaLabel : undefined"
        tabindex="-1"
      >
        <header v-if="title || $slots.title || closable" class="u-drawer__header">
          <h2 v-if="title || $slots.title" :id="titleId" class="u-drawer__title">
            <slot name="title">{{ title }}</slot>
          </h2>
          <button
            v-if="closable"
            type="button"
            class="u-drawer__close"
            :aria-label="closeLabel || dsT('commons.close')"
            @click="close"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div class="u-drawer__body">
          <slot />
        </div>

        <footer v-if="$slots.footer" class="u-drawer__footer">
          <slot name="footer" />
        </footer>
      </section>
    </div>
  </teleport>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
  import { dsT } from '@/lib/i18n';

  export type UDrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

  export interface UDrawerProps {
    modelValue: boolean;
    title?: string;
    ariaLabel?: string;
    placement?: UDrawerPlacement;
    size?: string;
    closable?: boolean;
    closeOnBackdrop?: boolean;
    closeOnEsc?: boolean;
    closeLabel?: string;
    teleport?: boolean;
  }

  const props = withDefaults(defineProps<UDrawerProps>(), {
    title: undefined,
    ariaLabel: 'Panel',
    placement: 'right',
    size: '420px',
    closable: true,
    closeOnBackdrop: true,
    closeOnEsc: true,
    closeLabel: undefined,
    teleport: true,
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
    (e: 'open'): void;
    (e: 'close'): void;
  }>();

  const titleId = useId();
  const panelRef = ref<HTMLElement | null>(null);
  let previousFocus: HTMLElement | null = null;

  const panelStyle = computed(() => {
    if (props.placement === 'left' || props.placement === 'right') {
      return { width: props.size, maxWidth: '100vw' };
    }
    return { height: props.size, maxHeight: '100vh' };
  });

  function close() {
    emit('update:modelValue', false);
    emit('close');
  }

  function onBackdropClick() {
    if (props.closeOnBackdrop) close();
  }

  function onEscape() {
    if (props.closeOnEsc) close();
  }

  watch(
    () => props.modelValue,
    async (isOpen) => {
      if (isOpen) {
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        await nextTick();
        panelRef.value?.focus();
        emit('open');
      } else if (previousFocus) {
        previousFocus.focus();
        previousFocus = null;
      }
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    if (previousFocus) {
      previousFocus.focus();
      previousFocus = null;
    }
  });
</script>

<style lang="scss" scoped>
  .u-drawer-root {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
  }

  .u-drawer-backdrop {
    position: absolute;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.45);
  }

  .u-drawer {
    position: fixed;
    z-index: 1;
    display: flex;
    flex-direction: column;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-xl);
    outline: none;

    &.-right {
      top: 0;
      right: 0;
      bottom: 0;
    }

    &.-left {
      top: 0;
      left: 0;
      bottom: 0;
    }

    &.-top {
      top: 0;
      left: 0;
      right: 0;
    }

    &.-bottom {
      bottom: 0;
      left: 0;
      right: 0;
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &__title {
      margin: 0;
      font-size: var(--heading-04, 19px);
      font-weight: 700;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-left: auto;
      min-width: 32px;
      min-height: 32px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--color-text-secondary, var(--color-neutral-700));
      cursor: pointer;

      &:hover {
        background-color: var(--color-background-light, var(--color-neutral-100));
        color: var(--color-text-primary, var(--color-neutral-900));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 20px;
    }

    &__footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 20px;
      border-top: 1px solid var(--color-neutral-200, #e6e6e6);
    }
  }
</style>
