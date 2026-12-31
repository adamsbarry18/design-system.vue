<template>
  <div ref="rootRef" :style="{ width: width || '100%' }" class="u-tag-input">
    <u-tooltip v-for="tag in visibleTags" :key="getTagKey(tag)">
      <span class="u-tag-input__tag" @click="handleTagClick(tag)">
        <icon-base
          v-if="tag.icon"
          :icon="tag.icon"
          :size="16"
          :color="tag.color ? tag.color : 'var(--color-white)'"
        />
        <span class="tag-name" :title="getTagLabel(tag)">{{ formatTagValue(tag) }}</span>
        <button
          v-if="!disabled"
          type="button"
          class="u-tag-input__tag-close"
          :aria-label="`Remove ${getTagLabel(tag)}`"
          @click.stop="handleTagClose(tag)"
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
      <template v-if="hasTooltip(tag)" #content>
        <slot name="tooltip" :tag="tag">
          <span>{{ getTagLabel(tag) }}</span>
          <div v-if="hasTagFilters(tag)">
            <u>{{ $t('commons.taginput.filters') }}</u>
            <ul>
              <li v-for="filter of getTagFilters(tag)" :key="filter.key">
                {{ filter.key }} : {{ filter.value }}
              </li>
            </ul>
          </div>
        </slot>
      </template>
    </u-tooltip>

    <u-tooltip v-if="invisibleTags.length > 0">
      <span class="u-tag-input__tag u-tag-input__tag--counter">
        <span>+{{ invisibleTags.length }}</span>
      </span>
      <template #content>
        <ul>
          <li v-for="tag in invisibleTags" :key="getTagKey(tag)" class="collapsed-tag-item">
            <span>{{ formatTagValue(tag) }}</span>
            <button
              v-if="!disabled"
              type="button"
              class="close-icon-wrapper"
              :aria-label="`Remove ${getTagLabel(tag)}`"
              @click="handleTagClose(tag)"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-neutral-500)"
                stroke-width="2.5"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </li>
        </ul>
      </template>
    </u-tooltip>

    <template v-if="inputVisible">
      <template v-if="type === '' || type === 'number' || type === 'string'">
        <div v-if="autocompletion" class="u-tag-input__autocomplete">
          <input
            ref="saveTagInput"
            v-model="inputValue"
            type="text"
            class="input-new-tag u-tag-input__input"
            role="combobox"
            :aria-expanded="suggestionsOpen"
            :aria-controls="suggestionsId"
            aria-autocomplete="list"
            :aria-activedescendant="activeSuggestionId"
            @focus="openSuggestions"
            @input="onAutocompleteInput"
            @keydown="onAutocompleteKeydown"
            @paste="handlePaste"
          />
          <teleport to="body">
            <ul
              v-if="suggestionsOpen && suggestions.length > 0"
              :id="suggestionsId"
              ref="suggestionsRef"
              role="listbox"
              class="u-tag-input__suggestions"
              :style="suggestionsStyle"
              @mousedown.prevent
            >
              <li
                v-for="(item, index) in suggestions"
                :id="getSuggestionId(index)"
                :key="`${item.value}-${index}`"
                role="option"
                :aria-selected="activeSuggestionIndex === index"
                :class="['u-tag-input__suggestion', { 'is-active': activeSuggestionIndex === index }]"
                @mouseenter="activeSuggestionIndex = index"
                @click="handleAutocompleteSelect(item)"
              >
                <u-tooltip v-if="hasAutocompleteTooltip(item.value)" placement="right">
                  <div class="autocomplete-tooltip-text">{{ item.value }}</div>
                  <template #content>{{ item.value }}</template>
                </u-tooltip>
                <div v-else>{{ item.value }}</div>
              </li>
            </ul>
          </teleport>
        </div>
        <input
          v-else
          ref="saveTagInput"
          v-model="inputValue"
          type="text"
          class="input-new-tag u-tag-input__input"
          @keyup.enter="handleInputConfirm"
          @keydown.esc="cancelInput"
          @blur="handleInputConfirm"
          @paste="handlePaste"
        />
      </template>
      <u-select-group
        v-else-if="type === 'enum'"
        ref="selectGroup"
        v-model="inputValue"
        :options="filteredEnumOptions"
        :automatic-dropdown="true"
        :teleported="false"
        :popper-class="'tag-input-select-group-popper'"
        :focus-on-mount="true"
        placeholder=""
        class="input-new-tag-select"
        @change="handleInputConfirm"
        @blur="onBlur"
        @visible-change="onSelectVisibleChange"
      />
    </template>
    <template v-else>
      <u-tooltip v-if="isFull">
        <template #default>
          <div>
            <button type="button" class="button-new-tag -button-like" disabled>+</button>
          </div>
        </template>
        <template #content>
          {{
            $t('commons.taginput.too-much-elements.tooltip', {
              limit: maxTotalValues,
            })
          }}
        </template>
      </u-tooltip>
      <button
        v-else-if="!disabled"
        type="button"
        class="button-new-tag -button-like"
        aria-label="Add tag"
        @click.stop="showInput"
      >
        +
      </button>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, type CSSProperties } from 'vue';
  import { ellipsis } from '@/libs/utils/String';
  import { generateId } from '@/lib/id';
  import { useFloating } from '@/lib/floating';
  import type { Placement } from '@/lib/types';
  import { dsT } from '@/lib/i18n';
  import { dsLogger } from '@/lib/logger';
  import IconBase from '@/modules/ui/icons/IconBase.vue';
  import UTooltip from '../others/UTooltip.vue';
  import USelectGroup, { type SelectOption } from './USelectGroup.vue';

  const MAX_TAG_LENGTH = 25;

  export interface TagItem {
    value: string | number | Record<string, unknown>;
    label?: string;
    icon?: string;
    color?: string;
  }

  export interface AutocompleteItem {
    value: string;
    [key: string]: unknown;
  }

  interface TagInputProps {
    type?: '' | 'override' | 'enum' | 'number' | 'string';
    values: TagItem[];
    width?: string;
    enumOptions?: SelectOption[];
    autocompletion?: boolean;
    disabled?: boolean;
    collapseLimit?: number;
    maxTotalValues?: number;
  }

  const props = defineProps<TagInputProps>();
  const slots = useSlots();

  const emit = defineEmits([
    'tag-click',
    'remove-item',
    'change',
    'show-input',
    'add-tag-click',
    'add-item',
    'query-search-async',
    'blur',
  ]);

  const suggestionsId = generateId('u-tag-input-suggestions');
  const rootRef = ref<HTMLElement | null>(null);
  const inputVisible = ref(false);
  const inputValue = ref<string | number>('');
  const saveTagInput = ref<HTMLInputElement | null>(null);
  const selectGroup = ref<InstanceType<typeof USelectGroup> | null>(null);
  const suggestions = ref<AutocompleteItem[]>([]);
  const suggestionsRef = ref<HTMLElement | null>(null);
  const suggestionsOpen = ref(false);
  const activeSuggestionIndex = ref(-1);
  const suggestionsPlacement = ref<Placement>('bottom-start');

  const { floatingStyle: suggestionsFloatingStyle } = useFloating({
    referenceRef: saveTagInput,
    floatingRef: suggestionsRef,
    placement: suggestionsPlacement,
    open: suggestionsOpen,
    offset: 4,
  });

  const suggestionsStyle = computed<CSSProperties>(() => ({
    ...suggestionsFloatingStyle.value,
    minWidth: saveTagInput.value ? `${Math.round(saveTagInput.value.offsetWidth)}px` : '180px',
  }));

  const activeSuggestionId = computed<string | undefined>(() => {
    if (!suggestionsOpen.value || activeSuggestionIndex.value < 0) return undefined;
    return getSuggestionId(activeSuggestionIndex.value);
  });

  const getSuggestionId = (index: number): string => `${suggestionsId}-opt-${index}`;

  const visibleTags = computed(() => {
    if (props.collapseLimit === 0) {
      return props.values;
    }
    return props.values.slice(0, props.collapseLimit);
  });

  const invisibleTags = computed(() => {
    const limit = props.collapseLimit ?? Number.MAX_SAFE_INTEGER;
    if (limit === 0 || props.values.length < limit) {
      return [];
    }
    return props.values.slice(limit);
  });

  const filteredEnumOptions = computed<SelectOption[]>(() => {
    const existing: unknown[] = props.values.map((v) => v.value);
    return (props.enumOptions || []).filter((o) => !existing.includes(o.value));
  });

  const isFull = computed(() => {
    return props.values.length >= (props.maxTotalValues ?? Number.MAX_SAFE_INTEGER);
  });

  const hasTagFilters = (tag: TagItem): boolean => {
    return (
      typeof tag.value === 'object' &&
      tag.value !== null &&
      Object.prototype.hasOwnProperty.call(tag.value, 'filters')
    );
  };

  const getTagLabel = (tag: TagItem): string => {
    let tagLabel: unknown = tag.value;

    if (props.type === 'enum' && props.enumOptions) {
      const option = props.enumOptions.find((o) => o.value === tag.value);
      if (option && option.label) {
        tagLabel = option.label;
      }
    } else if (
      typeof tag.value === 'object' &&
      tag.value !== null &&
      Object.prototype.hasOwnProperty.call(tag.value, 'text')
    ) {
      tagLabel = (tag.value as Record<string, unknown>).text;
    } else if (tag.label) {
      tagLabel = tag.label;
    }

    return String(tagLabel ?? '');
  };

  const getTagKey = (tag: TagItem): string => {
    if (typeof tag.value === 'string' || typeof tag.value === 'number') {
      return String(tag.value);
    }
    const ordered: Record<string, unknown> = {};
    const record = tag.value as Record<string, unknown>;
    Object.keys(record)
      .sort()
      .forEach((key) => {
        ordered[key] = record[key];
      });
    return JSON.stringify(ordered);
  };

  const getTagFilters = (tag: TagItem): Array<{ key: string; value: unknown }> => {
    if (!hasTagFilters(tag)) {
      return [];
    }
    const filters = (tag.value as Record<string, unknown>).filters as Record<string, unknown>;
    return Object.keys(filters).map((key) => ({
      key,
      value: filters[key],
    }));
  };

  const handleTagClick = (tag: TagItem) => {
    emit('tag-click', tag);
  };

  const handleTagClose = (tag: TagItem) => {
    emit('remove-item', tag);
    emit(
      'change',
      props.values.filter((item) => item !== tag)
    );
  };

  const onSelectVisibleChange = (visible: boolean) => {
    if (!visible) {
      inputVisible.value = false;
    }
  };

  const showInput = () => {
    emit('show-input');
    if (props.type === 'override') {
      emit('add-tag-click');
    } else {
      inputVisible.value = true;
      if (props.type === '' || props.type === 'string' || props.type === 'number') {
        nextTick(() => {
          saveTagInput.value?.focus();
        });
      }
    }
  };

  const cancelInput = () => {
    inputVisible.value = false;
    inputValue.value = '';
    suggestionsOpen.value = false;
    suggestions.value = [];
    activeSuggestionIndex.value = -1;
  };

  const handleInputConfirm = () => {
    const localInputValue = inputValue.value;
    if (validateInput(localInputValue)) {
      emit('add-item', localInputValue);
      const tag: TagItem = { value: localInputValue };
      if (props.type === 'enum') {
        const option = (props.enumOptions ?? []).find((o) => o.value === localInputValue);
        if (option?.icon) {
          tag.icon = option.icon;
        }
        if (option?.color) {
          tag.color = option.color;
        }
      }

      emit('change', [...props.values, tag]);
    }
    cancelInput();
    if (props.type === 'enum') {
      openSelectGroup();
    }
  };

  const openSelectGroup = () => {
    setTimeout(() => {
      if (filteredEnumOptions.value.length !== 0 && !isFull.value) {
        showInput();
        selectGroup.value?.focus();
      }
    }, 100);
  };

  const validateInput = (localInputValue: string | number): boolean => {
    if (!localInputValue && localInputValue !== 0) {
      return false;
    }
    if (props.values.find((v) => getTagKey(v) === getTagKey({ value: localInputValue }))) {
      return false;
    }
    if (props.type === 'number' && Number.isNaN(Number(localInputValue))) {
      return false;
    }
    if (isFull.value) {
      return false;
    }
    return true;
  };

  const requestSuggestions = (queryString: string) => {
    emit('query-search-async', {
      queryString,
      cb: (results: AutocompleteItem[]) => {
        suggestions.value = Array.isArray(results) ? results : [];
        activeSuggestionIndex.value = suggestions.value.length > 0 ? 0 : -1;
        suggestionsOpen.value = inputVisible.value && suggestions.value.length > 0;
      },
    });
  };

  const openSuggestions = () => {
    requestSuggestions(String(inputValue.value ?? ''));
  };

  const onAutocompleteInput = () => {
    requestSuggestions(String(inputValue.value ?? ''));
  };

  const handleAutocompleteSelect = (item: AutocompleteItem) => {
    if (item.value !== dsT('commons.autocomplete.no-result')) {
      inputValue.value = item.value;
      handleInputConfirm();
    } else {
      inputValue.value = '';
      suggestionsOpen.value = false;
    }
  };

  const onAutocompleteKeydown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
        if (suggestions.value.length > 0) {
          event.preventDefault();
          suggestionsOpen.value = true;
          activeSuggestionIndex.value = (activeSuggestionIndex.value + 1) % suggestions.value.length;
        }
        break;
      case 'ArrowUp':
        if (suggestions.value.length > 0) {
          event.preventDefault();
          suggestionsOpen.value = true;
          activeSuggestionIndex.value =
            (activeSuggestionIndex.value - 1 + suggestions.value.length) % suggestions.value.length;
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (
          suggestionsOpen.value &&
          activeSuggestionIndex.value >= 0 &&
          suggestions.value[activeSuggestionIndex.value]
        ) {
          handleAutocompleteSelect(suggestions.value[activeSuggestionIndex.value]);
        } else {
          handleInputConfirm();
        }
        break;
      case 'Escape':
        event.preventDefault();
        cancelInput();
        break;
      default:
        break;
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const data = event.clipboardData?.getData('Text');
    if (!data) return;

    const splittedData = data
      .split(/;|\t|\n|(?: \/ )/)
      .map((e: string) => e.trim())
      .filter((e: string) => validateInput(e));

    if (splittedData.length > 1) {
      event.stopPropagation();
      event.preventDefault();

      const maxValues = props.maxTotalValues ?? Number.MAX_SAFE_INTEGER;
      if (props.values.length + splittedData.length > maxValues) {
        splittedData.length = Math.max(0, maxValues - props.values.length);
        dsLogger.error(
          dsT('audience.taginput.too-much-elements.toast', {
            added: splittedData.length,
            limit: maxValues,
          })
        );
      }

      const formattedValues: TagItem[] = splittedData.map((value: string) => {
        emit('add-item', value);
        return { value };
      });
      emit('change', [...props.values, ...formattedValues]);
      cancelInput();
    }
  };

  const formatTagValue = (tag: TagItem): string => {
    return ellipsis(getTagLabel(tag), MAX_TAG_LENGTH);
  };

  const hasTooltip = (tag: TagItem): boolean => {
    return (
      getTagLabel(tag).length > MAX_TAG_LENGTH || getTagFilters(tag).length > 0 || Boolean(slots.tooltip)
    );
  };

  const hasAutocompleteTooltip = (value: string): boolean => {
    if (typeof document === 'undefined') return false;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return value.length > 25;
    context.font = '12px Roboto';
    return context.measureText(value).width > 170;
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (!inputVisible.value) return;
    const target = event.target as Node;
    const tagInputEl = saveTagInput.value;
    const selectGroupEl = selectGroup.value?.$el as HTMLElement | undefined;
    const plusButton = rootRef.value?.querySelector('.button-new-tag');

    if (
      tagInputEl &&
      !tagInputEl.contains(target) &&
      !suggestionsRef.value?.contains(target) &&
      !plusButton?.contains(target) &&
      (!selectGroupEl || !selectGroupEl.contains(target))
    ) {
      handleInputConfirm();
    }
  };

  const onBlur = () => {
    setTimeout(() => emit('blur'), 100);
  };

  onMounted(() => {
    document.addEventListener('click', handleClickOutside);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
  });
</script>

<style lang="scss" scoped>
  .u-tag-input {
    display: flex;
    position: relative;
    flex-wrap: wrap;
    transition: border-color 0.2s;
    margin-bottom: 20px;
    border: 1px solid var(--color-input-border);
    border-radius: 4px;
    background-color: var(--color-background-white);
    padding: 4px;
    min-width: 180px;
    min-height: 40px;

    &:focus-within {
      outline: var(--ds-focus-ring);
      outline-offset: var(--ds-focus-offset);
    }

    &:hover {
      border-color: var(--color-input-border-hover);
    }

    &__tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      position: relative;
      z-index: 2;
      margin: 2px 4px;
      padding: 0 8px;
      border-radius: 3px;
      background: var(--color-neutral-800);
      color: var(--color-white);
      height: 26px;
      line-height: 26px;
      white-space: nowrap;
      font-size: var(--caption);

      &--counter {
        padding: 0 8px;
      }
    }

    .tag-name {
      font-weight: 500;
      color: var(--color-white);
    }

    &__tag-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--color-white);
      cursor: pointer;

      &:hover {
        opacity: 0.8;
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }

    &__autocomplete {
      position: relative;
      display: inline-flex;
    }

    &__input {
      margin: 2px 4px;
      padding: 0 10px;
      height: 26px;
      min-width: 180px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-background-white);
      color: var(--color-neutral-800);
      font-size: var(--paragraph-03);

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }

    .button-new-tag {
      margin: 2px 4px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      padding: 0;
      width: 26px;
      height: 26px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--color-neutral-800);
      font-size: var(--paragraph-03);
      background: var(--color-white);
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }

      &:disabled,
      &.is-disabled {
        border-color: var(--color-input-disabled-border);
        color: var(--color-input-disabled-content);
        background-color: var(--color-disabled-bg);
        cursor: not-allowed;
      }

      &:hover:not(:disabled) {
        border-color: var(--color-input-border-hover);
        background: var(--color-white);
      }
    }
  }

  .input-new-tag {
    margin-right: 10px;
    width: auto;
    min-width: 180px;
  }

  .input-new-tag-select {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    :deep(.u-select-group__control) {
      height: 100%;
      min-height: 100%;
      border: transparent;
      background-color: transparent;
      box-shadow: none;
    }
  }

  .collapsed-tag-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-width: 150px;

    .close-icon-wrapper {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-left: 16px;
      padding: 2px;
      border: none;
      background: transparent;
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }
  }

  .autocomplete-tooltip-text {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :global(.u-tag-input__suggestions) {
    z-index: 2600;
    margin: 0;
    padding: 4px 0;
    list-style: none;
    max-height: 240px;
    overflow-y: auto;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-xl);
  }

  :global(.u-tag-input__suggestion) {
    padding: 8px 12px;
    font-size: var(--paragraph-03);
    cursor: pointer;
  }

  :global(.u-tag-input__suggestion:hover),
  :global(.u-tag-input__suggestion.is-active) {
    background-color: var(--color-neutral-100);
  }

  :global(.tag-input-select-group-popper) {
    padding: 0;
    margin: 0;
    box-shadow: var(--box-shadow-xl);
    border: none;
    overflow: hidden;
    border-radius: 4px;
  }
</style>
