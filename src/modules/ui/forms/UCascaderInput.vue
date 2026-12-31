<template>
  <div
    ref="rootRef"
    class="u-cascader-input"
    :class="{ '-disabled': disabled, '-focused': isFocused, '-open': isOpen }"
    @focusout="handleFocusOut"
  >
    <div ref="triggerRef" class="u-cascader-input__control" @click="handleClick">
      <input
        ref="inputRef"
        v-model="searchQuery"
        type="text"
        role="combobox"
        class="u-cascader-input__field"
        :disabled="disabled"
        :placeholder="placeholderLabel"
        :aria-expanded="isOpen"
        :aria-controls="panelId"
        aria-autocomplete="list"
        @focus="handleFocus"
        @input="handleSearchInput"
        @keydown.esc.prevent="closePanel"
        @keydown.enter.prevent="handleEnter"
      />
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="u-cascader-input__caret"
        :class="{ '-open': isOpen }"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>

    <teleport to="body">
      <div
        v-if="isOpen"
        :id="panelId"
        ref="panelRef"
        class="u-cascader-input-popper"
        :style="floatingStyle"
        @mousedown.prevent
        @keydown.esc.prevent="closePanel"
      >
        <ul v-if="isSearching" role="listbox" class="u-cascader-input__suggestions">
          <li v-if="filteredPaths.length === 0" class="u-cascader-input__empty">
            {{ emptyLabel }}
          </li>
          <li v-for="(entry, index) in filteredPaths" :key="entry.path.join('/')" role="none">
            <button
              type="button"
              role="option"
              class="u-cascader-input__suggestion"
              :class="{ 'is-active': index === 0 }"
              :aria-selected="isSamePath(entry.path, value)"
              @click="commitSelection(entry.path)"
            >
              {{ entry.display }}
            </button>
          </li>
        </ul>

        <div v-else class="u-cascader-input__columns">
          <ul
            v-for="(column, colIndex) in columns"
            :key="colIndex"
            class="u-cascader-input__list"
            role="group"
          >
            <li
              v-for="node in column"
              :key="String(node.value)"
              class="u-cascader-input__item"
              :class="{
                'is-active': activePath[colIndex] === node.value,
                'is-disabled': Boolean(node.disabled),
              }"
              role="none"
              @mouseenter="onNodeHover(node, colIndex)"
            >
              <button
                type="button"
                class="u-cascader-input__node"
                :disabled="Boolean(node.disabled)"
                @click="onNodeClick(node, colIndex)"
              >
                <div
                  class="cascader-node-label-wrapper"
                  :title="`${node.label} ${hasChildren(node) ? `(${node.children!.length})` : ''}`"
                >
                  <span class="main-node-label">{{ node.label }}</span>
                  <span v-if="hasChildren(node) && showChildrenCount" class="children-count">
                    ({{ node.children!.length }})
                  </span>
                </div>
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
                  class="u-cascader-input__arrow"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue';
  import { dsT } from '@/lib/i18n';
  import { generateId } from '@/lib/id';
  import { useFloating } from '@/lib/floating';
  import type { Placement } from '@/lib/types';

  export interface CascaderOption {
    value: string | number;
    label: string;
    disabled?: boolean;
    children?: CascaderOption[];
    [key: string]: unknown;
  }

  interface FlatPathEntry {
    path: Array<string | number>;
    labels: string[];
    display: string;
  }

  const props = defineProps({
    placeholder: {
      type: String,
      default: () => dsT('commons.searchbar.default-placeholder'),
    },
    options: {
      type: Array as PropType<CascaderOption[]>,
      default: () => [],
    },
    input: {
      type: Array as PropType<Array<string | number>>,
      default: () => [],
    },
    labelFormatter: {
      type: Function as PropType<(path: Array<string | number>) => string>,
      required: true,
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
    showChildrenCount: {
      type: Boolean,
      default: false,
    },
    focusOnMount: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['change']);

  const panelId = generateId('u-cascader-input');
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLElement | null>(null);
  const inputRef = ref<HTMLInputElement | null>(null);
  const panelRef = ref<HTMLElement | null>(null);

  const value = ref<Array<string | number>>(props.input ? [...props.input] : []);
  const activePath = ref<Array<string | number>>([]);
  const searchQuery = ref('');
  const isFocused = ref(false);
  const isOpen = ref(false);
  const isEditing = ref(false);
  const placement = ref<Placement>('bottom-start');

  const { floatingStyle } = useFloating({
    referenceRef: triggerRef,
    floatingRef: panelRef,
    placement,
    open: isOpen,
    offset: 4,
  });

  const hasChildren = (node: CascaderOption): boolean => {
    return Array.isArray(node.children) && node.children.length > 0;
  };

  const formattedValue = computed(() => {
    return value.value.length > 0 ? props.labelFormatter([...value.value]) : '';
  });

  const placeholderLabel = computed(() => {
    return formattedValue.value || props.placeholder;
  });

  const emptyLabel = computed(() => {
    const translated = dsT('commons.autocomplete.no-result');
    return translated && translated !== 'commons.autocomplete.no-result' ? translated : 'No matches';
  });

  const isSearching = computed(() => isEditing.value && searchQuery.value.trim().length > 0);

  const columns = computed<CascaderOption[][]>(() => {
    const result: CascaderOption[][] = [];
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

  const flattenPaths = (
    nodes: CascaderOption[],
    parentPath: Array<string | number> = [],
    parentLabels: string[] = []
  ): FlatPathEntry[] => {
    const entries: FlatPathEntry[] = [];
    for (const node of nodes) {
      if (node.disabled) continue;
      const path = [...parentPath, node.value];
      const labels = [...parentLabels, node.label];
      const isLeaf = !hasChildren(node);
      if (isLeaf || props.allowParentSelection) {
        entries.push({
          path,
          labels,
          display: labels.join(' / '),
        });
      }
      if (!isLeaf && node.children) {
        entries.push(...flattenPaths(node.children, path, labels));
      }
    }
    return entries;
  };

  const filteredPaths = computed<FlatPathEntry[]>(() => {
    const keyword = searchQuery.value.trim().toLowerCase();
    if (!keyword) return [];
    return flattenPaths(props.options).filter(
      (entry) =>
        entry.labels.some((label) => label.toLowerCase().includes(keyword)) ||
        entry.path.some((segment) => String(segment).toLowerCase().includes(keyword))
    );
  });

  const isSamePath = (a: Array<string | number>, b: Array<string | number>): boolean => {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  };

  const syncDisplayInput = () => {
    isEditing.value = false;
    searchQuery.value = formattedValue.value;
  };

  const openPanel = () => {
    if (props.disabled) return;
    isOpen.value = true;
    activePath.value = value.value.length > 0 ? [...value.value] : [];
  };

  const closePanel = () => {
    isOpen.value = false;
    syncDisplayInput();
  };

  const handleClick = () => {
    if (props.disabled) return;
    isFocused.value = true;
    inputRef.value?.focus();
    openPanel();
  };

  const handleFocus = () => {
    if (props.disabled) return;
    isFocused.value = true;
    openPanel();
  };

  const handleFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (related && (rootRef.value?.contains(related) || panelRef.value?.contains(related))) {
      return;
    }
    isFocused.value = false;
    closePanel();
  };

  const handleSearchInput = () => {
    isEditing.value = true;
    if (!isOpen.value) openPanel();
  };

  const handleEnter = () => {
    if (isSearching.value && filteredPaths.value.length > 0) {
      commitSelection(filteredPaths.value[0].path);
    }
  };

  const onNodeHover = (node: CascaderOption, colIndex: number) => {
    if (props.expandTrigger !== 'hover' || node.disabled) return;
    const nextPath = activePath.value.slice(0, colIndex);
    nextPath.push(node.value);
    activePath.value = nextPath;
  };

  const commitSelection = (path: Array<string | number>) => {
    value.value = [...path];
    emit('change', path.length ? [...path] : null);
    closePanel();
  };

  const onNodeClick = (node: CascaderOption, colIndex: number) => {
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

  watch(
    () => props.input,
    (val) => {
      value.value = val ? [...val] : [];
      if (!isEditing.value) {
        searchQuery.value = formattedValue.value;
      }
    }
  );

  onMounted(() => {
    syncDisplayInput();
    document.addEventListener('mousedown', onDocumentMousedown);

    if (props.focusOnMount) {
      nextTick(() => {
        inputRef.value?.focus();
        openPanel();
      });
    }
  });

  onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocumentMousedown);
  });
</script>

<style lang="scss">
  .u-cascader-input {
    position: relative;
    width: 100%;

    &__control {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 35px;
      padding: 0 10px 0 12px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-white);
      cursor: pointer;

      &:hover {
        border-color: var(--color-input-border-hover);
      }

      &:focus-within {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__field {
      flex: 1 1 auto;
      min-width: 0;
      border: 0;
      background: transparent;
      color: var(--color-neutral-800);
      font-size: var(--paragraph-02);
      padding: 0;

      &:focus {
        outline: none;
      }

      &::placeholder {
        color: var(--color-neutral-500);
      }

      &:disabled {
        cursor: not-allowed;
        color: var(--color-input-disabled-content);
      }
    }

    &__caret {
      flex-shrink: 0;
      color: var(--color-neutral-700);
      transition: transform 0.2s ease;

      &.-open {
        transform: rotate(180deg);
      }
    }

    &.-disabled .u-cascader-input__control {
      background-color: var(--color-input-disabled-background);
      border-color: var(--color-input-disabled-border);
      cursor: not-allowed;
    }
  }

  .u-cascader-input-popper {
    z-index: 2600;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    box-shadow: var(--box-shadow-xl);
    overflow: hidden;

    .u-cascader-input__columns {
      display: flex;
    }

    .u-cascader-input__list {
      min-width: 180px;
      max-width: 260px;
      height: 210px;
      overflow-y: auto;
      margin: 0;
      padding: 4px 0;
      list-style: none;

      &:not(:last-child) {
        border-right: 1px solid var(--color-neutral-200);
      }
    }

    .u-cascader-input__item {
      &.is-active > .u-cascader-input__node {
        background-color: var(--color-neutral-100);
        color: var(--color-primary-500);
        font-weight: 600;
      }

      &.is-disabled > .u-cascader-input__node {
        color: var(--color-neutral-300);
        cursor: not-allowed;
      }
    }

    .u-cascader-input__node {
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

    .cascader-node-label-wrapper {
      display: flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: 8px;
      min-width: 0;

      .main-node-label {
        max-width: 20ch;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
      }

      .children-count {
        display: block;
        color: var(--color-neutral-500);
        font-weight: normal;
      }
    }

    .u-cascader-input__arrow {
      flex-shrink: 0;
    }

    .u-cascader-input__suggestions {
      min-width: 220px;
      max-height: 220px;
      overflow-y: auto;
      margin: 0;
      padding: 4px 0;
      list-style: none;
    }

    .u-cascader-input__suggestion {
      display: block;
      width: 100%;
      padding: 8px 12px;
      border: 0;
      background: transparent;
      color: var(--color-neutral-800);
      font-size: var(--paragraph-02);
      text-align: left;
      cursor: pointer;

      &:hover,
      &.is-active {
        background-color: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -2px;
      }
    }

    .u-cascader-input__empty {
      padding: 10px 12px;
      font-size: var(--paragraph-03);
      color: var(--color-neutral-500);
      text-align: center;
    }
  }
</style>
