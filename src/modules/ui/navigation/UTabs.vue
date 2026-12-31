<template>
  <div
    class="u-tabs demo-tabs"
    :class="[customClass, `u-tabs--${tabPosition}`, type ? `u-tabs--${type}` : '']"
  >
    <div
      class="u-tabs__header"
      role="tablist"
      :aria-orientation="isVertical ? 'vertical' : 'horizontal'"
      @keydown="onTablistKeydown"
    >
      <div v-for="tab in tabs" :key="tab.name" class="u-tabs__tab-wrap">
        <button
          :id="`tab-${tabsGroupId}-${tab.name}`"
          type="button"
          role="tab"
          class="u-tabs__tab"
          :class="{
            'is-active': activeName === tab.name,
            'is-disabled': tab.disabled,
            'tab-error': tab.error,
          }"
          :aria-selected="activeName === tab.name ? 'true' : 'false'"
          :aria-controls="`panel-${tabsGroupId}-${tab.name}`"
          :tabindex="activeName === tab.name ? 0 : -1"
          :disabled="tab.disabled"
          @click="selectTab(tab, $event)"
        >
          <icon-base v-if="tab.icon" class="tab-icon" size="20" :icon="tab.icon" :color="tab.iconColor" />
          <span>{{ tab.label }}</span>
        </button>
        <button
          v-if="(closable || editable || tab.closable) && !tab.disabled"
          type="button"
          class="u-tabs__close"
          :aria-label="`Close ${tab.label}`"
          @click.stop="removeTab(tab.name)"
        >
          ×
        </button>
      </div>
      <button
        v-if="editable"
        type="button"
        class="u-tabs__add"
        aria-label="Add tab"
        @click="emit('edit', undefined, 'add')"
      >
        +
      </button>
    </div>

    <div class="u-tabs__content">
      <slot />
    </div>
  </div>
</template>

<script lang="ts">
  import type { Component, InjectionKey } from 'vue';

  export interface RegisteredTab {
    name: string;
    label: string;
    disabled: boolean;
    icon?: string | Component | null;
    iconColor?: string;
    error: boolean;
    closable: boolean;
  }

  export interface TabsContext {
    groupId: string;
    activeName: Readonly<{ value: string | undefined }>;
    registerTab: (tab: RegisteredTab) => void;
    unregisterTab: (name: string) => void;
  }

  export const TABS_CONTEXT_KEY: InjectionKey<TabsContext> = Symbol('UTabsContext');
</script>

<script setup lang="ts">
  import { computed, provide, ref, useId, type PropType } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  const props = defineProps({
    modelValue: {
      type: [String, Number],
      default: undefined,
    },
    type: {
      type: String as PropType<'card' | 'border-card' | ''>,
      default: '',
    },
    closable: {
      type: Boolean,
      default: false,
    },
    tabPosition: {
      type: String as PropType<'top' | 'right' | 'bottom' | 'left'>,
      default: 'top',
    },
    editable: {
      type: Boolean,
      default: false,
    },
    customClass: {
      type: String,
      default: '',
    },
  });

  const emit = defineEmits(['update:modelValue', 'tab-click', 'tab-remove', 'edit']);

  const tabsGroupId = useId();
  const tabs = ref<RegisteredTab[]>([]);

  const activeName = computed<string | undefined>(() => {
    if (props.modelValue !== undefined && props.modelValue !== null) {
      return String(props.modelValue);
    }
    return tabs.value[0]?.name;
  });

  const isVertical = computed(() => props.tabPosition === 'left' || props.tabPosition === 'right');

  const registerTab = (tab: RegisteredTab) => {
    const existingIndex = tabs.value.findIndex((item) => item.name === tab.name);
    if (existingIndex === -1) {
      tabs.value.push(tab);
    } else {
      tabs.value.splice(existingIndex, 1, tab);
    }
  };

  const unregisterTab = (name: string) => {
    const index = tabs.value.findIndex((item) => item.name === name);
    if (index !== -1) {
      tabs.value.splice(index, 1);
    }
  };

  const selectTab = (tab: RegisteredTab, event: Event) => {
    if (tab.disabled) return;
    emit('update:modelValue', tab.name);
    emit('tab-click', { props: { name: tab.name, label: tab.label }, paneName: tab.name }, event);
  };

  const removeTab = (name: string) => {
    emit('tab-remove', name);
    emit('edit', name, 'remove');
  };

  const onTablistKeydown = (event: KeyboardEvent) => {
    const enabled = tabs.value.filter((tab) => !tab.disabled);
    if (!enabled.length) return;
    const currentIndex = enabled.findIndex((tab) => tab.name === activeName.value);
    const nextKey = isVertical.value ? 'ArrowDown' : 'ArrowRight';
    const prevKey = isVertical.value ? 'ArrowUp' : 'ArrowLeft';

    let nextIndex = -1;
    if (event.key === nextKey) {
      nextIndex = (currentIndex + 1) % enabled.length;
    } else if (event.key === prevKey) {
      nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = enabled.length - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      const target = enabled[nextIndex];
      selectTab(target, event);
      document.getElementById(`tab-${tabsGroupId}-${target.name}`)?.focus();
    }
  };

  provide(TABS_CONTEXT_KEY, {
    groupId: tabsGroupId,
    activeName,
    registerTab,
    unregisterTab,
  });
</script>

<style scoped lang="scss">
  .u-tabs {
    display: flex;
    flex-direction: column;

    &--bottom {
      flex-direction: column-reverse;
    }

    &--left {
      flex-direction: row;
    }

    &--right {
      flex-direction: row-reverse;
    }

    &__header {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      border-bottom: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &--left &__header,
    &--right &__header {
      flex-direction: column;
      align-items: stretch;
      border-bottom: 0;
      border-right: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &--right &__header {
      border-right: 0;
      border-left: 1px solid var(--color-neutral-200, #e6e6e6);
    }

    &__tab-wrap {
      display: inline-flex;
      align-items: center;
    }

    &__tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 40px;
      padding: 8px 16px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--color-text-secondary, var(--color-neutral-700));
      font: inherit;
      font-size: var(--paragraph-03, 14px);
      font-weight: 500;
      cursor: pointer;

      &:hover:not(:disabled) {
        color: var(--color-text-link, var(--color-blue-700));
      }

      &.is-active {
        border-bottom-color: var(--color-primary-button-bg, var(--color-blue-700));
        color: var(--color-text-link, var(--color-blue-700));
        font-weight: 600;
      }

      &.tab-error {
        color: var(--color-status-error, #e03131);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -2px;
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
    }

    &--card &__tab {
      border: 1px solid var(--color-neutral-200, #e6e6e6);
      border-bottom: 0;
      border-radius: 4px 4px 0 0;

      &.is-active {
        background-color: var(--color-background-white, #ffffff);
      }
    }

    &--border-card {
      border: 1px solid var(--color-neutral-200, #e6e6e6);
      border-radius: 4px;
      background-color: var(--color-background-white, #ffffff);

      .u-tabs__header {
        background-color: var(--color-background-light, var(--color-neutral-100));
      }

      .u-tabs__tab.is-active {
        background-color: var(--color-background-white, #ffffff);
      }
    }

    &__close,
    &__add {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      min-height: 24px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--color-text-secondary, var(--color-neutral-700));
      cursor: pointer;

      &:hover {
        background-color: var(--color-background-light, var(--color-neutral-100));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__content {
      flex: 1 1 auto;
      padding: 16px 0;
    }

    &--left &__content,
    &--right &__content {
      padding: 0 16px;
      height: 100%;
    }
  }
</style>
