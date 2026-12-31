<template>
  <div ref="rootRef" class="u-cascader-menu" :class="{ '-disabled-input': disabled, '-open': isOpen }">
    <button
      ref="triggerRef"
      type="button"
      class="u-cascader-menu__trigger"
      :disabled="disabled"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      aria-haspopup="menu"
      @click="togglePanel"
      @blur="handleBlur"
      @keydown.esc.prevent="closePanel"
    >
      <span class="u-cascader-menu__placeholder">{{ displayText }}</span>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="u-cascader-menu__caret"
        :class="{ '-open': isOpen }"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <teleport to="body">
      <div
        v-if="isOpen"
        :id="panelId"
        ref="panelRef"
        role="menu"
        class="u-cascader-menu-popper"
        :style="floatingStyle"
        @mousedown.prevent
        @keydown.esc.prevent="closePanel"
      >
        <ul v-for="(column, colIndex) in columns" :key="colIndex" class="u-cascader-menu__list" role="group">
          <li
            v-for="node in column"
            :key="String(node.value)"
            class="u-cascader-menu__item"
            :class="{
              'is-active': activePath[colIndex] === node.value,
              'is-disabled': Boolean(node.disabled),
            }"
            role="none"
            @mouseenter="onNodeHover(node, colIndex)"
          >
            <button
              type="button"
              role="menuitem"
              class="u-cascader-menu__node"
              :disabled="Boolean(node.disabled)"
              :aria-haspopup="hasChildren(node) ? 'menu' : undefined"
              :aria-expanded="hasChildren(node) ? activePath[colIndex] === node.value : undefined"
              @click="onNodeClick(node, colIndex)"
            >
              <span class="u-cascader-menu__label">{{ node.label }}</span>
              <svg
                v-if="hasChildren(node)"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="u-cascader-menu__arrow"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </li>
        </ul>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, type PropType } from 'vue';
  import { dsT } from '@/lib/i18n';
  import { generateId } from '@/lib/id';
  import { useFloating } from '@/lib/floating';
  import type { Placement } from '@/lib/types';

  export interface CascaderMenuOption {
    value: string | number;
    label: string;
    disabled?: boolean;
    children?: CascaderMenuOption[];
    [key: string]: unknown;
  }

  const props = defineProps({
    placeholder: {
      type: String,
      default: () => dsT('commons.searchbar.default-placeholder'),
    },
    options: {
      type: Array as PropType<CascaderMenuOption[]>,
      default: () => [],
    },
    input: {
      type: Array as PropType<Array<string | number>>,
      default: undefined,
    },
    allowParentSelection: {
      type: Boolean,
      default: false,
    },
    expandTrigger: {
      type: String as PropType<'click' | 'hover'>,
      default: 'click',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['select']);

  const panelId = generateId('u-cascader-menu');
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLElement | null>(null);
  const panelRef = ref<HTMLElement | null>(null);
  const isOpen = ref(false);
  const activePath = ref<Array<string | number>>([]);
  const hasSelectedItem = ref(false);
  const placement = ref<Placement>('bottom-start');

  const { floatingStyle } = useFloating({
    referenceRef: triggerRef,
    floatingRef: panelRef,
    placement,
    open: isOpen,
    offset: 4,
  });

  const displayText = computed(() => props.placeholder);

  const hasChildren = (node: CascaderMenuOption): boolean => {
    return Array.isArray(node.children) && node.children.length > 0;
  };

  const columns = computed<CascaderMenuOption[][]>(() => {
    const result: CascaderMenuOption[][] = [];
    let currentList = props.options;
    if (!currentList || currentList.length === 0) return result;
    result.push(currentList);

    for (const val of activePath.value) {
      const match = currentList.find((item) => item.value === val);
      if (match && hasChildren(match)) {
        currentList = match.children!;
        result.push(currentList);
      } else {
        break;
      }
    }
    return result;
  });

  const openPanel = () => {
    if (props.disabled) return;
    isOpen.value = true;
  };

  const closePanel = () => {
    isOpen.value = false;
    activePath.value = [];
    if (hasSelectedItem.value) {
      hasSelectedItem.value = false;
    }
  };

  const togglePanel = () => {
    if (props.disabled) return;
    if (isOpen.value) {
      closePanel();
    } else {
      openPanel();
    }
  };

  const handleBlur = (evt: FocusEvent) => {
    if (evt.relatedTarget !== null) {
      hasSelectedItem.value = true;
    }
  };

  const onNodeHover = (node: CascaderMenuOption, colIndex: number) => {
    if (props.expandTrigger !== 'hover' || node.disabled) return;
    const nextPath = activePath.value.slice(0, colIndex);
    nextPath.push(node.value);
    activePath.value = nextPath;
  };

  const commitSelection = (path: Array<string | number>) => {
    emit('select', [...path]);
    hasSelectedItem.value = true;
    closePanel();
  };

  const onNodeClick = (node: CascaderMenuOption, colIndex: number) => {
    if (node.disabled) return;
    const nextPath = activePath.value.slice(0, colIndex);
    nextPath.push(node.value);
    activePath.value = nextPath;

    if (!hasChildren(node) || props.allowParentSelection) {
      commitSelection(nextPath);
    }
  };

  const onDocumentMousedown = (event: MouseEvent) => {
    if (!isOpen.value) return;
    const target = event.target as Node;
    if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
      return;
    }
    closePanel();
  };

  onMounted(() => {
    document.addEventListener('mousedown', onDocumentMousedown);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocumentMousedown);
  });
</script>

<style lang="scss">
  .u-cascader-menu {
    position: relative;
    width: 100%;

    &__trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      height: 35px;
      padding: 0 12px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-white);
      color: var(--color-neutral-800);
      font-size: var(--paragraph-02);
      cursor: pointer;
      text-align: left;

      &:hover:not(:disabled) {
        border-color: var(--color-input-border-hover);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        background-color: var(--color-input-disabled-background);
        color: var(--color-input-disabled-content);
      }
    }

    &__placeholder {
      flex: 1 1 auto;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__caret {
      flex-shrink: 0;
      transition: transform 0.2s ease;

      &.-open {
        transform: rotate(180deg);
      }
    }

    &.-disabled-input .u-cascader-menu__trigger {
      color: var(--color-neutral-800);
      cursor: not-allowed;
    }
  }

  .u-cascader-menu-popper {
    z-index: 2600;
    display: flex;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    box-shadow: var(--box-shadow-xl);
    overflow: hidden;

    .u-cascader-menu__list {
      min-width: 180px;
      max-width: 260px;
      height: 190px;
      overflow-y: auto;
      margin: 0;
      padding: 4px 0;
      list-style: none;

      &:not(:last-child) {
        border-right: 1px solid var(--color-neutral-200);
      }
    }

    .u-cascader-menu__item {
      &.is-active > .u-cascader-menu__node {
        background-color: var(--color-neutral-100);
        color: var(--color-primary-500);
        font-weight: 600;
      }

      &.is-disabled > .u-cascader-menu__node {
        color: var(--color-neutral-300);
        cursor: not-allowed;
      }
    }

    .u-cascader-menu__node {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      border: 0;
      background: transparent;
      color: var(--color-neutral-800);
      font-size: var(--paragraph-02);
      text-align: left;
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -2px;
      }
    }

    .u-cascader-menu__label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .u-cascader-menu__arrow {
      flex-shrink: 0;
    }
  }
</style>
