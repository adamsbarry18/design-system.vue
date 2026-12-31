<template>
  <div
    ref="rootRef"
    :class="[
      'u-select-group',
      {
        '-icon-prefix': iconPrefix !== null,
        '-disabled': disabled,
        '-open': isOpen,
        '-multiple': multiple,
      },
    ]"
    @focusout="handleFocusOut"
  >
    <div
      ref="triggerRef"
      class="u-select-group__control"
      :role="filterable ? 'group' : 'combobox'"
      :tabindex="disabled || (filterable && isOpen) ? -1 : 0"
      :aria-expanded="filterable ? undefined : isOpen"
      :aria-controls="filterable ? undefined : listboxId"
      :aria-haspopup="filterable ? undefined : 'listbox'"
      :aria-disabled="disabled ? 'true' : undefined"
      :aria-activedescendant="activeOptionId"
      @click="handleTriggerClick"
      @keydown="handleKeydown"
    >
      <icon-base
        v-if="iconPrefix"
        :icon="iconPrefix"
        class="u-select-group__prefix-icon"
        color="var(--color-neutral-800)"
        :size="20"
      />

      <div v-if="multiple && selectedOptions.length > 0" class="u-select-group__tags">
        <span
          v-for="item in selectedOptions"
          :key="String(item.key ?? item.value)"
          class="u-select-group__tag"
        >
          <span class="u-select-group__tag-text">{{ item.label }}</span>
          <button
            v-if="!disabled"
            type="button"
            class="u-select-group__tag-close"
            :aria-label="`Remove ${item.label}`"
            @click.stop="removeSelected(item)"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </span>
      </div>

      <input
        v-if="filterable"
        ref="filterInputRef"
        v-model="searchQuery"
        type="text"
        class="u-select-group__input"
        role="combobox"
        :disabled="disabled"
        :placeholder="inputPlaceholder"
        :aria-expanded="isOpen"
        :aria-controls="listboxId"
        aria-autocomplete="list"
        :aria-activedescendant="activeOptionId"
        @focus="handleInputFocus"
        @input="handleSearchInput"
        @keydown="handleKeydown"
      />

      <span
        v-else-if="!multiple || selectedOptions.length === 0"
        :class="['u-select-group__value', { '-placeholder': !displayLabel }]"
      >
        {{ displayLabel || placeholder }}
      </span>

      <span class="u-select-group__suffix">
        <button
          v-if="showClearButton"
          type="button"
          class="u-select-group__clear"
          aria-label="Clear selection"
          @click.stop="handleClear"
        >
          <svg
            width="14"
            height="14"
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
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-neutral-800)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="u-select-group__caret"
          :class="{ '-open': isOpen }"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </div>

    <teleport to="body" :disabled="!teleported">
      <div
        v-if="isOpen"
        :id="listboxId"
        ref="dropdownRef"
        role="listbox"
        :aria-multiselectable="multiple ? 'true' : undefined"
        :class="['u-select-group__dropdown', popperClass, { '-inline': !teleported }]"
        :style="dropdownStyle"
        @mousedown.prevent
      >
        <div v-if="flatVisibleOptions.length === 0" class="u-select-group__empty">
          {{ emptyText }}
        </div>

        <template v-else-if="groupBy === ''">
          <div
            v-for="(item, idx) in filteredOptions"
            :id="getOptionId(idx)"
            :key="String(item.key ?? item.value)"
            role="option"
            :aria-selected="isSelected(item)"
            :aria-disabled="isOptionDisabled(item) ? 'true' : undefined"
            :class="[
              'u-select-group__item',
              {
                'is-selected': isSelected(item),
                'is-active': activeIndex === idx,
                'is-disabled': isOptionDisabled(item),
              },
            ]"
            @mouseenter="setActiveIndex(idx)"
            @click.stop="selectOption(item)"
          >
            <u-tooltip v-if="item.tooltip" placement="top">
              <span class="u-select-group-option" :title="item.label">
                <icon-base
                  v-if="item.icon"
                  :icon="item.icon"
                  class="option-icon"
                  :color="item.color ?? 'var(--color-neutral-800)'"
                  :size="20"
                />
                <span class="option-label -text-ellipsis">{{ item.label }}</span>
                <span v-if="item.suffix" class="option-suffix -text-ellipsis">{{ item.suffix }}</span>
              </span>
              <template #content>
                <p>{{ item.tooltip }}</p>
              </template>
            </u-tooltip>
            <span v-else class="u-select-group-option" :title="item.label">
              <icon-base
                v-if="item.icon"
                :icon="item.icon"
                class="option-icon"
                :color="item.color ?? 'var(--color-neutral-800)'"
                :size="20"
              />
              <span class="option-label -text-ellipsis">{{ item.label }}</span>
              <span v-if="item.suffix" class="option-suffix -text-ellipsis">{{ item.suffix }}</span>
            </span>
          </div>
        </template>

        <template v-else>
          <div
            v-for="group in groupedEntries"
            :key="group.label"
            role="group"
            :aria-labelledby="withGroupLabel ? `${listboxId}-grp-${group.index}` : undefined"
            class="u-select-group__group"
          >
            <div
              v-if="withGroupLabel"
              :id="`${listboxId}-grp-${group.index}`"
              class="u-select-group__group-label"
            >
              {{ group.label }}
            </div>
            <div
              v-for="entry in group.items"
              :id="getOptionId(entry.flatIndex)"
              :key="String(entry.option.key ?? entry.option.value)"
              role="option"
              :aria-selected="isSelected(entry.option)"
              :aria-disabled="isOptionDisabled(entry.option) ? 'true' : undefined"
              :class="[
                'u-select-group__item',
                {
                  'is-selected': isSelected(entry.option),
                  'is-active': activeIndex === entry.flatIndex,
                  'is-disabled': isOptionDisabled(entry.option),
                },
              ]"
              @mouseenter="setActiveIndex(entry.flatIndex)"
              @click.stop="selectOption(entry.option)"
            >
              <u-tooltip v-if="entry.option.tooltip" placement="top">
                <span class="u-select-group-option" :title="entry.option.label">
                  <icon-base
                    v-if="entry.option.icon"
                    :icon="entry.option.icon"
                    class="option-icon"
                    :color="entry.option.color ?? 'var(--color-neutral-800)'"
                    :size="20"
                  />
                  <span class="option-label -text-ellipsis">{{ entry.option.label }}</span>
                  <span v-if="entry.option.suffix" class="option-suffix -text-ellipsis">
                    {{ entry.option.suffix }}
                  </span>
                </span>
                <template #content>
                  <p>{{ entry.option.tooltip }}</p>
                </template>
              </u-tooltip>
              <span v-else class="u-select-group-option" :title="entry.option.label">
                <icon-base
                  v-if="entry.option.icon"
                  :icon="entry.option.icon"
                  class="option-icon"
                  :color="entry.option.color ?? 'var(--color-neutral-800)'"
                  :size="20"
                />
                <span class="option-label -text-ellipsis">{{ entry.option.label }}</span>
                <span v-if="entry.option.suffix" class="option-suffix -text-ellipsis">
                  {{ entry.option.suffix }}
                </span>
              </span>
            </div>
          </div>
        </template>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    type CSSProperties,
    type PropType,
  } from 'vue';
  import { groupBy as _groupBy } from '@/libs/utils/Array';
  import { isObject } from '@/libs/utils/Object';
  import { generateId } from '@/lib/id';
  import { useFloating } from '@/lib/floating';
  import type { Placement } from '@/lib/types';
  import { dsT } from '@/lib/i18n';
  import IconBase from '@/modules/ui/icons/IconBase.vue';
  import UTooltip from '../others/UTooltip.vue';

  export interface SelectOption {
    key?: string | number;
    label: string;
    value: unknown;
    disabled?: boolean;
    icon?: string;
    color?: string;
    tooltip?: string;
    suffix?: string;
  }

  export type SelectModelValue = string | number | Record<string, unknown> | unknown[] | null;

  interface GroupedEntry {
    label: string;
    index: number;
    items: Array<{ option: SelectOption; flatIndex: number }>;
  }

  const props = defineProps({
    modelValue: {
      type: [String, Number, Object, Array] as PropType<SelectModelValue>,
      default: undefined,
    },
    options: {
      type: Array as PropType<SelectOption[]>,
      default: () => [],
    },
    placeholder: {
      type: String,
      default: '',
    },
    automaticDropdown: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    focusOnMount: {
      type: Boolean,
      default: false,
    },
    filterable: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    multipleLimit: {
      type: Number,
      default: 0,
    },
    groupBy: {
      type: String,
      default: '',
    },
    withGroupLabel: {
      type: Boolean,
      default: true,
    },
    popperClass: {
      type: String,
      default: '',
    },
    teleported: {
      type: Boolean,
      default: true,
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    fallbackLabel: {
      type: String as PropType<string | null>,
      default: null,
    },
  });

  const emit = defineEmits(['update:modelValue', 'change', 'blur', 'visible-change']);

  const listboxId = generateId('u-select-listbox');
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLElement | null>(null);
  const filterInputRef = ref<HTMLInputElement | null>(null);
  const dropdownRef = ref<HTMLElement | null>(null);

  const localValue = ref<unknown>(props.modelValue);
  const isOpen = ref(false);
  const searchQuery = ref('');
  const activeIndex = ref(-1);
  const triggerWidth = ref(0);
  const placement = ref<Placement>('bottom-start');

  const { floatingStyle } = useFloating({
    referenceRef: triggerRef,
    floatingRef: dropdownRef,
    placement,
    open: computed(() => isOpen.value && props.teleported),
    offset: 4,
  });

  const emptyText = computed(() => {
    const translated = dsT('commons.autocomplete.no-result');
    return translated && translated !== 'commons.autocomplete.no-result' ? translated : 'No options';
  });

  const dropdownStyle = computed<CSSProperties>(() => {
    if (!props.teleported) {
      return {
        minWidth: triggerWidth.value > 0 ? `${triggerWidth.value}px` : '100%',
      };
    }
    return {
      ...floatingStyle.value,
      minWidth: triggerWidth.value > 0 ? `${triggerWidth.value}px` : undefined,
    };
  });

  const getComparable = (val: unknown): unknown => {
    if (isObject(val) && 'value' in (val as Record<string, unknown>)) {
      return (val as Record<string, unknown>).value;
    }
    return val;
  };

  const valuesEqual = (a: unknown, b: unknown): boolean => {
    if (isObject(a) && isObject(b)) {
      return getComparable(a) === getComparable(b);
    }
    return a === b;
  };

  const selectedArray = computed<unknown[]>(() => {
    return Array.isArray(localValue.value) ? localValue.value : [];
  });

  const selectedOption = computed<SelectOption | undefined>(() => {
    if (props.multiple) return undefined;
    return props.options.find((o) => valuesEqual(o.value, localValue.value));
  });

  const selectedOptions = computed<SelectOption[]>(() => {
    if (!props.multiple) return [];
    return selectedArray.value
      .map((val) => props.options.find((o) => valuesEqual(o.value, val)))
      .filter((o): o is SelectOption => Boolean(o));
  });

  const iconPrefix = computed<string | null>(() => {
    return selectedOption.value?.icon ?? null;
  });

  const displayLabel = computed<string>(() => {
    if (props.multiple) return '';
    if (selectedOption.value) return selectedOption.value.label;
    if (props.fallbackLabel && localValue.value !== undefined && localValue.value !== null) {
      if (localValue.value !== '') {
        return props.fallbackLabel;
      }
    }
    return '';
  });

  const inputPlaceholder = computed<string>(() => {
    if (props.multiple && selectedOptions.value.length > 0) return '';
    if (!isOpen.value && displayLabel.value) return displayLabel.value;
    return displayLabel.value || props.placeholder;
  });

  const showClearButton = computed<boolean>(() => {
    if (!props.clearable || props.disabled) return false;
    if (props.multiple) return selectedArray.value.length > 0;
    return localValue.value !== undefined && localValue.value !== null && localValue.value !== '';
  });

  const filteredOptions = computed<SelectOption[]>(() => {
    if (!props.filterable || !searchQuery.value.trim()) {
      return props.options;
    }
    const q = searchQuery.value.trim().toLowerCase();
    return props.options.filter((item) => item.label.toLowerCase().includes(q));
  });

  const groupedEntries = computed<GroupedEntry[]>(() => {
    if (!props.groupBy) return [];
    const grouped = _groupBy(filteredOptions.value, props.groupBy as keyof SelectOption);
    let cursor = 0;
    return Object.entries(grouped).map(([label, items], index) => ({
      label,
      index,
      items: items.map((option) => ({ option, flatIndex: cursor++ })),
    }));
  });

  const flatVisibleOptions = computed<SelectOption[]>(() => {
    if (!props.groupBy) return filteredOptions.value;
    return groupedEntries.value.flatMap((g) => g.items.map((e) => e.option));
  });

  const activeOptionId = computed<string | undefined>(() => {
    if (!isOpen.value || activeIndex.value < 0) return undefined;
    return getOptionId(activeIndex.value);
  });

  const getOptionId = (index: number): string => `${listboxId}-opt-${index}`;

  const isSelected = (item: SelectOption): boolean => {
    if (props.multiple) {
      return selectedArray.value.some((val) => valuesEqual(val, item.value));
    }
    return valuesEqual(item.value, localValue.value);
  };

  const isOptionDisabled = (item: SelectOption): boolean => {
    if (item.disabled) return true;
    if (
      props.multiple &&
      props.multipleLimit > 0 &&
      selectedArray.value.length >= props.multipleLimit &&
      !isSelected(item)
    ) {
      return true;
    }
    return false;
  };

  const measureTrigger = () => {
    if (triggerRef.value) {
      triggerWidth.value = Math.round(triggerRef.value.getBoundingClientRect().width);
    }
  };

  const setActiveIndex = (idx: number) => {
    activeIndex.value = idx;
  };

  const scrollActiveIntoView = () => {
    nextTick(() => {
      if (activeIndex.value < 0 || !dropdownRef.value) return;
      const el = dropdownRef.value.querySelector(`#${CSS.escape(getOptionId(activeIndex.value))}`);
      el?.scrollIntoView({ block: 'nearest' });
    });
  };

  const openDropdown = () => {
    if (props.disabled || isOpen.value) return;
    measureTrigger();
    isOpen.value = true;
    const selectedIdx = flatVisibleOptions.value.findIndex((o) => isSelected(o));
    activeIndex.value = selectedIdx >= 0 ? selectedIdx : 0;
    scrollActiveIntoView();
  };

  const closeDropdown = () => {
    if (!isOpen.value) return;
    isOpen.value = false;
    searchQuery.value = '';
    activeIndex.value = -1;
  };

  const toggleDropdown = () => {
    if (isOpen.value) {
      closeDropdown();
    } else {
      openDropdown();
    }
  };

  const emitValue = (value: unknown) => {
    localValue.value = value;
    emit('update:modelValue', value);
    emit('change', value);
  };

  const selectOption = (item: SelectOption) => {
    if (isOptionDisabled(item)) return;
    if (props.multiple) {
      const current = [...selectedArray.value];
      const existingIdx = current.findIndex((val) => valuesEqual(val, item.value));
      if (existingIdx >= 0) {
        current.splice(existingIdx, 1);
      } else {
        current.push(item.value);
      }
      emitValue(current);
      if (props.filterable) {
        searchQuery.value = '';
        filterInputRef.value?.focus();
      }
      return;
    }

    emitValue(item.value);
    closeDropdown();
    if (props.filterable) {
      filterInputRef.value?.blur();
    } else {
      triggerRef.value?.focus();
    }
  };

  const removeSelected = (item: SelectOption) => {
    if (props.disabled || !props.multiple) return;
    const next = selectedArray.value.filter((val) => !valuesEqual(val, item.value));
    emitValue(next);
  };

  const handleClear = () => {
    if (props.disabled) return;
    searchQuery.value = '';
    emitValue(props.multiple ? [] : undefined);
    closeDropdown();
  };

  const handleTriggerClick = () => {
    if (props.disabled) return;
    if (props.filterable) {
      filterInputRef.value?.focus();
      openDropdown();
      return;
    }
    toggleDropdown();
  };

  const handleInputFocus = () => {
    if (props.disabled) return;
    if (props.automaticDropdown || props.filterable) {
      openDropdown();
    }
  };

  const handleSearchInput = () => {
    if (!isOpen.value) openDropdown();
    activeIndex.value = flatVisibleOptions.value.length > 0 ? 0 : -1;
  };

  const moveActive = (delta: 1 | -1) => {
    const list = flatVisibleOptions.value;
    if (list.length === 0) return;
    let next = activeIndex.value;
    for (let i = 0; i < list.length; i += 1) {
      next = (next + delta + list.length) % list.length;
      if (!isOptionDisabled(list[next])) {
        activeIndex.value = next;
        scrollActiveIntoView();
        return;
      }
    }
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (props.disabled) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen.value) {
          openDropdown();
        } else {
          moveActive(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!isOpen.value) {
          openDropdown();
        } else {
          moveActive(-1);
        }
        break;
      case 'Home':
        if (isOpen.value && flatVisibleOptions.value.length > 0) {
          event.preventDefault();
          activeIndex.value = 0;
          scrollActiveIntoView();
        }
        break;
      case 'End':
        if (isOpen.value && flatVisibleOptions.value.length > 0) {
          event.preventDefault();
          activeIndex.value = flatVisibleOptions.value.length - 1;
          scrollActiveIntoView();
        }
        break;
      case 'Enter':
        if (isOpen.value && activeIndex.value >= 0) {
          event.preventDefault();
          const option = flatVisibleOptions.value[activeIndex.value];
          if (option) selectOption(option);
        } else if (!isOpen.value) {
          event.preventDefault();
          openDropdown();
        }
        break;
      case ' ':
        if (!props.filterable) {
          event.preventDefault();
          if (isOpen.value && activeIndex.value >= 0) {
            const option = flatVisibleOptions.value[activeIndex.value];
            if (option) selectOption(option);
          } else {
            openDropdown();
          }
        }
        break;
      case 'Escape':
        if (isOpen.value) {
          event.preventDefault();
          closeDropdown();
        }
        break;
      case 'Tab':
        closeDropdown();
        break;
      default:
        break;
    }
  };

  const handleFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (related && (rootRef.value?.contains(related) || dropdownRef.value?.contains(related))) {
      return;
    }
    closeDropdown();
    emit('blur');
  };

  const handleDocumentMousedown = (event: MouseEvent) => {
    if (!isOpen.value) return;
    const target = event.target as Node;
    if (rootRef.value?.contains(target) || dropdownRef.value?.contains(target)) {
      return;
    }
    closeDropdown();
  };

  const focus = () => {
    if (props.disabled) return;
    if (props.filterable && filterInputRef.value) {
      filterInputRef.value.focus();
    } else {
      triggerRef.value?.focus();
    }
    if (props.automaticDropdown) {
      openDropdown();
    }
  };

  watch(
    () => props.modelValue,
    (newValue) => {
      localValue.value = newValue;
    }
  );

  watch(isOpen, (visible) => {
    emit('visible-change', visible);
  });

  onMounted(() => {
    document.addEventListener('mousedown', handleDocumentMousedown);
    if (props.focusOnMount) {
      nextTick(() => focus());
    }
  });

  onBeforeUnmount(() => {
    document.removeEventListener('mousedown', handleDocumentMousedown);
  });

  defineExpose({ focus });
</script>

<style lang="scss">
  .u-select-group {
    position: relative;
    display: inline-block;
    width: 100%;
    min-width: 140px;

    &__control {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      min-height: 40px;
      padding: 4px 32px 4px 12px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-white);
      color: var(--color-neutral-800);
      font-size: var(--paragraph-02);
      cursor: pointer;
      position: relative;
      transition: border-color 0.2s ease;

      &:hover {
        border-color: var(--color-input-border-hover);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
        border-color: var(--color-input-border);
      }
    }

    &.-open .u-select-group__control {
      border-color: var(--color-input-border-hover);
    }

    &.-no-border .u-select-group__control {
      border: none;
    }

    &.-error .u-select-group__control {
      border: 1px solid var(--color-status-error);
    }

    &.-disabled {
      cursor: not-allowed;

      .u-select-group__control {
        background-color: var(--color-input-disabled-background);
        border-color: var(--color-input-disabled-border);
        color: var(--color-input-disabled-content);
        cursor: not-allowed;

        &:hover {
          border-color: var(--color-input-disabled-border);
        }
      }
    }

    &.-icon-prefix .u-select-group__control {
      padding-left: 36px;
    }

    &__prefix-icon {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
    }

    &__value {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 1.4;

      &.-placeholder {
        color: var(--color-neutral-500);
      }
    }

    &__input {
      flex: 1 1 60px;
      min-width: 40px;
      height: 28px;
      border: none;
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

    &__tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
    }

    &__tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 26px;
      padding: 0 10px;
      border-radius: 16px;
      background-color: var(--color-neutral-800);
      color: var(--color-neutral-100);
      font-size: var(--caption);
      font-weight: 700;
    }

    &__tag-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--color-neutral-100);
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }

    &__suffix {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    &__clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--color-neutral-600);
      cursor: pointer;

      &:hover {
        color: var(--color-neutral-900);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }

    &__caret {
      pointer-events: none;
      transition: transform 0.2s ease;

      &.-open {
        transform: rotate(180deg);
      }
    }
  }

  .u-select-group__dropdown {
    z-index: 2600;
    max-height: 274px;
    overflow-y: auto;
    padding: 4px 0;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-xl);

    &.-inline {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      width: 100%;
    }
  }

  .u-select-group__empty {
    padding: 10px 12px;
    font-size: var(--paragraph-03);
    color: var(--color-neutral-500);
    text-align: center;
  }

  .u-select-group__group-label {
    padding: 6px 12px 4px;
    font-size: var(--caption);
    font-weight: 700;
    color: var(--color-neutral-500);
    text-transform: uppercase;
  }

  .u-select-group__item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    font-size: var(--paragraph-02);
    color: var(--color-neutral-800);
    cursor: pointer;

    &:hover,
    &.is-active {
      background-color: var(--color-neutral-100);
    }

    &.is-selected {
      background-color: var(--color-neutral-100);
      font-weight: 600;
    }

    &.is-disabled {
      color: var(--color-neutral-300);
      cursor: not-allowed;

      &:hover {
        background-color: transparent;
      }
    }

    .u-select-group-option {
      display: flex;
      align-items: center;
      width: 100%;

      .option-icon {
        margin-right: 8px;
        flex-shrink: 0;
      }

      .option-label {
        display: block;
        max-width: 400px;
      }

      .option-suffix {
        margin-left: 4px;
        font-size: var(--paragraph-03);
        color: var(--color-neutral-600);
      }
    }
  }
</style>
