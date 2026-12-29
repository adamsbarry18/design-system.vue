<template>
  <div ref="rootRef" class="u-dropdown" @keydown="onRootKeydown">
    <button
      ref="triggerRef"
      type="button"
      class="u-dropdown__trigger"
      :disabled="disabled"
      aria-haspopup="menu"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="menuId"
      @click="toggle"
    >
      <slot name="trigger">{{ label }}</slot>
    </button>

    <ul
      v-show="isOpen"
      :id="menuId"
      ref="menuRef"
      class="u-dropdown__menu"
      :class="`-${align}`"
      role="menu"
    >
      <template v-for="(item, index) in items" :key="item.id ?? `${item.label}-${index}`">
        <li v-if="item.divider" role="separator" class="u-dropdown__separator" />
        <li v-else role="none">
          <button
            type="button"
            role="menuitem"
            class="u-dropdown__item"
            :class="{ '-danger': item.danger }"
            :disabled="item.disabled"
            @click="selectItem(item)"
          >
            <icon-base v-if="item.icon" :icon="item.icon" :size="16" color="currentColor" />
            <span>{{ item.label }}</span>
          </button>
        </li>
      </template>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, ref, useId, type Component } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  export interface UDropdownItem {
    id: string;
    label: string;
    icon?: string | Component;
    disabled?: boolean;
    danger?: boolean;
    divider?: boolean;
  }

  export interface UDropdownProps {
    label?: string;
    items: UDropdownItem[];
    align?: 'start' | 'end';
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<UDropdownProps>(), {
    label: 'Menu',
    align: 'start',
    disabled: false,
  });

  const emit = defineEmits<{
    (e: 'select', item: UDropdownItem): void;
  }>();

  const menuId = useId();
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLButtonElement | null>(null);
  const menuRef = ref<HTMLUListElement | null>(null);
  const isOpen = ref(false);

  function getEnabledItems(): HTMLButtonElement[] {
    if (!menuRef.value) return [];
    return Array.from(menuRef.value.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'));
  }

  async function open(focusFirst = false) {
    if (props.disabled) return;
    isOpen.value = true;
    await nextTick();
    if (focusFirst) {
      getEnabledItems()[0]?.focus();
    }
  }

  function close(restoreFocus = false) {
    if (!isOpen.value) return;
    isOpen.value = false;
    if (restoreFocus) {
      triggerRef.value?.focus();
    }
  }

  function toggle() {
    if (isOpen.value) {
      close(false);
    } else {
      open(false);
    }
  }

  function selectItem(item: UDropdownItem) {
    if (item.disabled) return;
    emit('select', item);
    close(true);
  }

  function onRootKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }

    if (!isOpen.value) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open(true);
      }
      return;
    }

    const enabled = getEnabledItems();
    if (!enabled.length) return;
    const activeIndex = enabled.indexOf(document.activeElement as HTMLButtonElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      enabled[(activeIndex + 1) % enabled.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      enabled[(activeIndex - 1 + enabled.length) % enabled.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      enabled[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      enabled[enabled.length - 1]?.focus();
    }
  }

  function onDocumentClick(event: MouseEvent) {
    if (!isOpen.value || !rootRef.value) return;
    if (!rootRef.value.contains(event.target as Node)) {
      close(false);
    }
  }

  onMounted(() => {
    document.addEventListener('click', onDocumentClick);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick);
  });
</script>

<style lang="scss" scoped>
  .u-dropdown {
    position: relative;
    display: inline-flex;

    &__trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 0 14px;
      border: 1px solid var(--color-secondary-button-border, var(--color-neutral-400));
      border-radius: 4px;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      font-size: var(--paragraph-03, 14px);
      font-weight: 500;
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: var(--color-background-light, var(--color-neutral-100));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        background-color: var(--color-button-disabled-background, var(--color-neutral-200));
        color: var(--color-button-disabled-content, var(--color-neutral-600));
      }
    }

    &__menu {
      position: absolute;
      top: calc(100% + 6px);
      z-index: 1000;
      min-width: 180px;
      margin: 0;
      padding: 6px 0;
      list-style: none;
      border: 1px solid var(--color-neutral-200, #e6e6e6);
      border-radius: 6px;
      background-color: var(--color-background-white, #ffffff);
      box-shadow: var(--box-shadow-m);

      &.-start {
        left: 0;
      }

      &.-end {
        right: 0;
      }
    }

    &__separator {
      height: 1px;
      margin: 6px 0;
      background-color: var(--color-neutral-200, #e6e6e6);
    }

    &__item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 14px;
      border: 0;
      background: transparent;
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      font-size: var(--paragraph-03, 14px);
      text-align: left;
      cursor: pointer;

      &:hover:not(:disabled),
      &:focus-visible {
        background-color: var(--color-background-light, var(--color-neutral-100));
        outline: none;
      }

      &:focus-visible {
        box-shadow: inset 3px 0 0 var(--ds-focus-color, var(--color-blue-700));
      }

      &.-danger {
        color: var(--color-status-error, #e03131);
      }

      &:disabled {
        cursor: not-allowed;
        color: var(--color-text-disabled, var(--color-neutral-600));
      }
    }
  }
</style>
