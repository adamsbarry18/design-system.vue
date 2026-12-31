<script lang="ts">
  import type { InjectionKey, VNodeChild } from 'vue';

  export interface TreeNodeInfo {
    expanded?: boolean;
    loading?: boolean;
    noLazyChildren?: boolean;
    indent?: number;
    level?: number;
    display?: boolean;
  }

  export interface ListColumnFilterMeta {
    filterable?: boolean;
    filterType?: string;
    filterProperty?: string;
    filterLabel?: string;
    filterFunction?: unknown;
    filterConfig?: Record<string, unknown>;
  }

  export interface ListColumnConfig {
    id: string;
    columnKey: string;
    columnDefaultVisibility: string;
    label?: string;
    className?: string;
    sortable: boolean | string;
    sortProp?: string;
    sortMethod?: (a: Record<string, unknown>, b: Record<string, unknown>) => number;
    sortBy?: string;
    width?: string;
    type?: string;
    minWidth?: string;
    align: string;
    headerClass: string;
    visible: boolean;
    customSort: boolean;
    filterMeta?: ListColumnFilterMeta;
    renderDefault?: (scope: { row: Record<string, unknown>; $index: number }) => VNodeChild;
    renderHeader?: () => VNodeChild;
  }

  export interface ListActionItem {
    icon?: string;
    label?: string;
    multiTarget?: boolean;
    filterFunc?: (row: Record<string, unknown>) => boolean;
    onClick?: (
      target: Record<string, unknown> | Record<string, unknown>[] | null,
      event: MouseEvent | null
    ) => void;
    children?: ListActionItem[];
  }

  export interface ListTableContext {
    registerColumn: (col: ListColumnConfig) => void;
    updateColumn: (col: ListColumnConfig) => void;
    unregisterColumn: (id: string) => void;
  }

  export const LIST_TABLE_KEY: InjectionKey<ListTableContext> = Symbol('UListTable');
</script>

<template>
  <div class="u-list-wrapper" :class="{ '-show-table-header': showTableHeader }">
    <div
      v-if="showHeader"
      class="header-wrapper"
      :class="{
        '-filter-active': filterPanelActive,
        '-show-header-right': showHeaderRight,
      }"
    >
      <div class="header">
        <div class="header-left">
          <div
            v-if="selectable && showSelectionSummary"
            class="selection-count"
            :class="{ '-with-selection': selection.length > 0 }"
          >
            {{
              $te(entitySelectedLabelKey)
                ? $t(entitySelectedLabelKey, { count: selection.length })
                : $t('commons.list-selected-entities-count', {
                    count: selection.length,
                  })
            }}
            <u-info v-if="selection.length > 0" placement="bottom" tooltip-class="selection-summary">
              <div v-for="(item, index) in selection" :key="index" class="selection-summary-item">
                <slot name="selection" :row="item" />
                <u-button
                  class="delete-selection-button"
                  type="secondary"
                  size="small"
                  icon="icon-cross"
                  :icon-size="16"
                  icon-color="var(--color-neutral-900)"
                  @click="toggleRowSelection(item, false)"
                />
              </div>
            </u-info>
          </div>
          <slot name="header" />
          <u-search-bar
            v-show="showSearchbar"
            v-model="searchBarInput"
            class="search-bar"
            :placeholder="$t('commons.searchbar.default-list')"
            icon-color="var(--color-neutral-700)"
            icon-position="left"
            clear
            @change="onSearchChange"
          >
            <template v-if="hasAvailableFilters" #suffix>
              <button type="button" class="filter-icon" @click="filterPanelActive = true">
                <icon-base icon="icon-filter" :size="22" color="var(--color-white)" />
                <p>{{ $t('commons.list.filters') }}</p>
                <u-filter-resume
                  v-if="filterCount > 0"
                  :filter-config="filterConfig"
                  :active-filter="filter"
                  @clear-filters="onClearFilters"
                />
              </button>
            </template>
          </u-search-bar>
        </div>
        <div class="header-right">
          <slot name="header-right" />
          <u-select-group
            v-if="!showTableHeader"
            :model-value="computedCurrentSort"
            :options="computedSortOptions"
            @change="updateTableSort"
          />
          <div v-if="showHeaderRight" class="numbers-size">
            <icon-base :icon="entityIcon" :size="26" color="white" class="count-icon" />
            <p>
              {{
                $te(entityLabelKey)
                  ? $t(entityLabelKey, { count: formsattedListCount })
                  : $t('commons.list-entities-count', {
                      count: formsattedListCount,
                    })
              }}
            </p>
          </div>
        </div>
      </div>
      <transition name="filter-fade" :duration="350">
        <u-filter
          v-show="filterPanelActive"
          v-model="filter"
          v-model:search="searchBarInput"
          :data-count="currentTotal"
          :config="filterConfig"
          @collapse="filterPanelActive = false"
          @change="onFilterChange"
        />
      </transition>
    </div>

    <div class="u-list-container">
      <u-contextual-menu ref="contextualMenu" :list="scopedContextualMenuItems" />
      <u-list-selection-actions
        v-if="selection.length > 0 && selectable && showTableHeader"
        :selection="selection"
        :actions="listActions"
        :paginated-data="paginatedData"
        :data="data"
        :select-all-across-pages="showSelectAllAcrossPages"
        @clear-all="clearSelection"
        @check-all="selectAll"
        @select-all-across-pages="onSelectAllAcrossPages"
      />
      <div
        v-if="hasConfigurableColumns && showTableHeader"
        v-show="editableColumns.length > 0"
        class="column-settings-button-wrapper"
      >
        <icon-base
          ref="settingsButton"
          icon="icon-settings"
          class="column-settings-button -button-like"
          :color="isSettingsPopperActive ? 'var(--color-neutral-800)' : 'var(--color-neutral-700)'"
          :size="24"
          @click="onSettingsClick"
        />
        <u-list-column-settings
          v-if="hasConfigurableColumns && showTableHeader"
          ref="columnSettingsPopper"
          :columns="editableColumns"
          :defaults="defaultVisibility"
          @hide="onSettingsExit"
          @column-visibility-change="onColumnVisibilityChange"
        />
      </div>

      <!-- Hidden slot mount to register UListColumn definitions reactively -->
      <div class="u-list__column-registry" hidden>
        <slot />
      </div>

      <div
        ref="tableWrapperRef"
        class="u-list__body-wrapper"
        :style="height ? { maxHeight: height } : undefined"
        @wheel="onScroll"
        @mouseleave="onMouseLeaveList"
      >
        <table
          ref="tableRef"
          class="u-list u-list__table"
          :class="{
            '-is-tree': isTree,
            '-cursor-pointer': hasPointer,
            '-bordered': hasBorder,
          }"
        >
          <thead v-if="showTableHeader" class="u-list__head">
            <tr class="u-list__header-row">
              <th v-if="selectable" class="u-list__th u-list__th--selection" style="width: 50px">
                <input
                  ref="selectAllCheckboxRef"
                  type="checkbox"
                  class="u-list__checkbox"
                  :checked="allVisibleSelected"
                  :disabled="selectableDisplayedRows.length === 0"
                  aria-label="Select all rows"
                  @change="toggleAllSelection"
                />
              </th>
              <th v-if="isTree" class="u-list__th u-list__th--tree" style="width: 45px" />
              <th
                v-for="col in visibleColumns"
                :key="col.id"
                class="u-list__th"
                :class="[col.className, col.headerClass, `align-${col.align || 'center'}`]"
                :style="{ width: col.width, minWidth: col.minWidth }"
                :aria-sort="getAriaSort(col)"
              >
                <div class="cell">
                  <button
                    v-if="col.sortable !== false"
                    type="button"
                    class="u-list__sort-btn"
                    :class="{
                      ascending: isColumnSorted(col, 'ascending'),
                      descending: isColumnSorted(col, 'descending'),
                    }"
                    @click="handleHeaderSortClick(col)"
                  >
                    <slot-renderer v-if="col.renderHeader" :render-fn="col.renderHeader" />
                    <span v-else class="u-list-column-header" :title="col.label">{{ col.label }}</span>
                    <span class="caret-wrapper" aria-hidden="true">
                      <i class="sort-caret ascending" />
                      <i class="sort-caret descending" />
                    </span>
                  </button>
                  <template v-else>
                    <slot-renderer v-if="col.renderHeader" :render-fn="col.renderHeader" />
                    <span v-else class="u-list-column-header" :title="col.label">{{ col.label }}</span>
                  </template>
                </div>
              </th>
              <th
                v-if="hasConfigurableColumns && showTableHeader && editableColumns.length > 0"
                class="u-list__th u-list__th--settings"
                style="width: 55px"
              >
                <div class="column-settings" />
              </th>
            </tr>
          </thead>

          <tbody class="u-list__body">
            <tr v-if="renderedRows.length === 0" class="u-list__empty-row">
              <td :colspan="totalColumnCount" class="u-list__empty-cell">
                <div class="u-list__empty-text">
                  <div v-if="loading || !isMounted" />
                  <slot v-else-if="filterCount === 0 && searchBarInput" name="empty">
                    <img class="empty_image" src="@/assets/images/svg/list_empty.svg" alt="" />
                    <p>{{ $t('commons.list.empty') }}</p>
                  </slot>
                  <div v-else-if="filterCount > 0">
                    <img src="@/assets/images/svg/list_empty_filter.svg" alt="" />
                    <p>{{ $t('commons.list.empty') }}</p>
                    <i18n-t keypath="commons.list.empty.filters.clear" tag="p">
                      <template #filterCount>{{ filterCount }}</template>
                      <template #action>
                        <button type="button" class="clear-filters-btn -button-like" @click="onClearFilters">
                          <strong>
                            <u>{{ $t('commons.list.empty.filters.clear.action') }}</u>
                          </strong>
                        </button>
                      </template>
                    </i18n-t>
                  </div>
                  <slot v-else name="empty">
                    <img class="empty_image" src="@/assets/images/svg/list_empty.svg" alt="" />
                    <p>{{ $t('commons.list.empty') }}</p>
                  </slot>
                </div>
              </td>
            </tr>

            <tr
              v-for="entry in renderedRows"
              :key="entry.key"
              class="u-list-row"
              :class="[
                rowClassNameWrapper(entry.row, entry.index),
                {
                  'u-list-row--level-1': entry.level >= 1,
                  'is-selected': isRowSelected(entry.row),
                },
              ]"
              @click="onRowClick(entry.row, $event)"
              @contextmenu="onRowRightClick(entry.row, $event)"
              @dblclick="onRowDoubleClick(entry.row)"
              @mouseenter="onRowHover(entry.row, $event)"
            >
              <td v-if="selectable" class="u-list__td u-list__td--selection" @click.stop>
                <input
                  type="checkbox"
                  class="u-list__checkbox"
                  :checked="isRowSelected(entry.row)"
                  :disabled="!canToggleRowSelection(entry.row, entry.index)"
                  :aria-label="`Select row ${entry.index + 1}`"
                  @change="onCheckboxToggle(entry.row, $event)"
                />
              </td>
              <td v-if="isTree" class="u-list__td u-list__td--tree" @click.stop>
                <button
                  v-if="hasTreeChildren(entry.row)"
                  type="button"
                  class="u-list__expand-btn"
                  :style="{ marginLeft: `${entry.level * 16}px` }"
                  :aria-expanded="isTreeExpanded(entry.row)"
                  :aria-label="isTreeExpanded(entry.row) ? 'Collapse row' : 'Expand row'"
                  @click="toggleTreeRow(entry.row, entry.level)"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    :class="{ '-expanded': isTreeExpanded(entry.row) }"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </td>
              <template v-for="(col, colIdx) in visibleColumns" :key="col.id">
                <td
                  v-if="!shouldSkipCell(entry.row, entry.index, col, colIdx)"
                  class="u-list__td"
                  :class="[col.className, `align-${col.align || 'center'}`]"
                  :rowspan="getCellSpan(entry.row, entry.index, col, colIdx).rowspan"
                  :colspan="getCellSpan(entry.row, entry.index, col, colIdx).colspan"
                  @mouseenter="onCellHover(entry.row, $event)"
                >
                  <div class="cell">
                    <cell-renderer
                      v-if="col.renderDefault"
                      :render-fn="col.renderDefault"
                      :row="entry.row"
                      :index="entry.index"
                    />
                    <span v-else-if="col.sortProp">{{ getCellText(entry.row, col.sortProp) }}</span>
                  </div>
                </td>
              </template>
              <td
                v-if="hasConfigurableColumns && showTableHeader && editableColumns.length > 0"
                class="u-list__td u-list__td--settings"
              />
            </tr>
            <slot name="append" />
          </tbody>
        </table>
      </div>
    </div>

    <u-list-pagination
      v-if="showPagination"
      :key="paginationKey"
      :total="currentTotal"
      :size="pageSize"
      :default-page="defaultPage"
      @page-change="onPaginationPageChange"
    />
    <u-list-row-buttons
      v-show="rowButtonsVisible"
      :pos="hoverElementPosition"
      :x-pos="xPosActionBtn()"
      @mouseleave="onLeaveRowButtons"
    >
      <div v-if="currentRowHover !== null" class="u-list-row-buttons">
        <slot name="action" :row="currentRowHover" />
      </div>
    </u-list-row-buttons>
  </div>
</template>

<script setup lang="ts">
  import {
    computed,
    defineComponent,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    watch,
    type PropType,
  } from 'vue';
  import { generateId } from '@/lib/id';
  import { dsT } from '@/lib/i18n';
  import { dsLogger } from '@/lib/logger';
  import { applyFiltersToList, type FilterConfig } from '@/libs/utils/Filter';
  import { debounce } from '@/libs/utils/Debounce';
  import { orderBy } from '@/libs/utils/Sort';
  import {
    hasSavedSort,
    hasSavedVisibility,
    isColumnVisible,
    LIST_COLUMN_VISIBILITY,
    getListSort,
    setSort,
    setVisibility,
  } from '@/libs/utils/List';

  import UButton from '@/modules/ui/basic/UButton.vue';
  import USelectGroup from '@/modules/ui/forms/USelectGroup.vue';
  import UFilter from '@/modules/ui/filter/UFilter.vue';
  import UFilterResume from '@/modules/ui/filter/UFilterResume.vue';
  import UContextualMenu from '@/modules/ui/navigation/UContextualMenu.vue';
  import USearchBar from '@/modules/ui/others/USearchBar.vue';
  import UInfo from '@/modules/ui/others/UInfo.vue';
  import UListColumnSettings from '@/modules/ui/data/UListColumnSettings.vue';
  import UListPagination from '@/modules/ui/data/UListPagination.vue';
  import UListRowButtons from '@/modules/ui/data/UListRowButtons.vue';
  import UListSelectionActions from '@/modules/ui/data/UListSelectionActions.vue';
  import IconBase from '@/modules/ui/icons/IconBase.vue';

  type ListRow = Record<string, unknown>;

  interface ContextualMenuItem {
    label: string;
    icon?: string;
    onClick?: () => void;
    children?: ContextualMenuItem[];
  }

  interface RenderedRowEntry {
    key: string;
    row: ListRow;
    index: number;
    level: number;
  }

  interface SpanResult {
    rowspan: number;
    colspan: number;
  }

  const SlotRenderer = defineComponent({
    name: 'UListSlotRenderer',
    props: {
      renderFn: {
        type: Function as PropType<(() => VNodeChild) | undefined>,
        default: undefined,
      },
    },
    setup(rendererProps) {
      return () => (rendererProps.renderFn ? rendererProps.renderFn() : null);
    },
  });

  const CellRenderer = defineComponent({
    name: 'UListCellRenderer',
    props: {
      renderFn: {
        type: Function as PropType<((scope: { row: ListRow; $index: number }) => VNodeChild) | undefined>,
        default: undefined,
      },
      row: {
        type: Object as PropType<ListRow>,
        required: true,
      },
      index: {
        type: Number,
        required: true,
      },
    },
    setup(cellProps) {
      return () =>
        cellProps.renderFn ? cellProps.renderFn({ row: cellProps.row, $index: cellProps.index }) : null;
    },
  });

  const props = defineProps({
    data: { type: Array as PropType<unknown[]>, default: () => [] },
    total: { type: Number, default: 0 },
    pageSize: { type: Number, default: 25 },
    entityIcon: { type: String, default: 'icon-object' },
    entityLabelKey: { type: String, default: 'commons.list-entities-count' },
    entitySelectedLabelKey: {
      type: String,
      default: 'commons.list-selected-entities-count',
    },
    selectable: { type: Boolean, default: false },
    selectableFilter: {
      type: Function as PropType<(row: ListRow, index: number) => boolean>,
      default: undefined,
    },
    reserveSelection: { type: Boolean, default: false },
    showHeader: { type: Boolean, default: true },
    showTableHeader: { type: Boolean, default: true },
    showSelectionSummary: { type: Boolean, default: false },
    showSearchbar: { type: Boolean, default: true },
    showPagination: { type: Boolean, default: false },
    showSelectAllAcrossPages: { type: Boolean, default: false },
    hasConfigurableColumns: { type: Boolean, default: true },
    isTree: { type: Boolean, default: false },
    showCounts: { type: Boolean, default: true },
    rowClassName: {
      type: Function as PropType<((info: { row: ListRow; rowIndex: number }) => string) | undefined>,
      default: undefined,
    },
    listKey: { type: String, default: 'list' },
    rowKey: { type: String, default: 'id' },
    height: { type: String, default: undefined },
    listActions: { type: Array as PropType<ListActionItem[]>, default: () => [] },
    searchFunction: {
      type: Function as PropType<(row: ListRow, searchInput?: string) => boolean>,
      default: (row: ListRow, searchInput = '') => {
        if (!row.name) return true;
        return String(row.name).toLowerCase().includes(searchInput.toLowerCase());
      },
    },
    defaultSort: {
      type: Object as PropType<{ prop?: string; order?: string }>,
      default: () => ({}),
    },
    sortOptions: {
      type: Array as PropType<Array<{ label: string; prop: string; order: string }>>,
      default: () => [],
      validator: (options: Array<{ label: string; prop: string; order: string }>) =>
        options.every((o) => o.label && o.prop && ['ascending', 'descending'].includes(o.order)),
    },
    load: {
      type: Function as PropType<
        ((row: ListRow, treeNode: TreeNodeInfo, resolve: (data: ListRow[]) => void) => void) | undefined
      >,
      default: undefined,
    },
    loading: { type: Boolean, default: false },
    extraFilterConfig: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
    spanMethod: {
      type: Function as PropType<
        | ((data: {
            row: ListRow;
            rowIndex: number;
            column: ListColumnConfig;
            columnIndex: number;
          }) => number[] | { rowspan: number; colspan: number } | undefined)
        | undefined
      >,
      default: undefined,
    },
    hasPointer: { type: Boolean, default: true },
    backendSortable: { type: Boolean, default: false },
    hasBorder: { type: Boolean, default: false },
    storeFiltersUrl: { type: Boolean, default: true },
    dataNavInput: { type: String as PropType<string | null>, default: null },
  });

  const emit = defineEmits([
    'selection-change',
    'row-click',
    'row-rightclick',
    'row-dblclick',
    'sort-change',
    'filter-change',
    'search-change',
    'change',
    'scroll',
    'scrolled-to-bottom',
    'expand-change',
  ]);

  const tableRef = ref<HTMLTableElement | null>(null);
  const tableWrapperRef = ref<HTMLDivElement | null>(null);
  const selectAllCheckboxRef = ref<HTMLInputElement | null>(null);
  const contextualMenu = ref<InstanceType<typeof UContextualMenu> | null>(null);
  const columnSettingsPopper = ref<InstanceType<typeof UListColumnSettings> | null>(null);
  const settingsButton = ref<InstanceType<typeof IconBase> | null>(null);

  const columns = ref<ListColumnConfig[]>([]);
  const contextualMenuTarget = ref<ListRow | null>(null);
  const editableColumns = ref<Array<{ key: string; label: string }>>([]);
  const selection = ref<ListRow[]>([]);
  const defaultVisibility = ref<Record<string, string>>({});
  const columnVisibility = ref<Record<string, boolean>>({});
  const filter = ref<Record<string, unknown>>({});
  const filterConfig = ref<Record<string, FilterConfig & Record<string, unknown>>>({});
  const currentSort = ref<{ prop: string; order: string } | null>(null);
  const isSettingsPopperActive = ref(false);
  const filterPanelActive = ref(false);
  const rightClickEvent = ref<MouseEvent | null>(null);
  const searchBarInput = ref('');
  const filterChangeDebouncer = ref<(() => void) | null>(null);
  const searchChangeDebouncer = ref<(() => void) | null>(null);
  const onChangeDebouncer = ref<(() => void) | null>(null);
  const hoverElementPosition = ref<{ top?: number; height?: number; bottom?: number }>({});
  const currentRowHover = ref<ListRow | null>(null);
  const oldRowNodeHover = ref<HTMLElement | null>(null);
  const rowButtonsVisible = ref(false);
  const isScrolling = ref(false);
  const scrollingTimeout = ref<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = ref(false);
  const currentPage = ref(1);
  const defaultPage = ref(1);
  const paginationKey = ref('defaultPaginationKey');
  const expandedKeys = ref<Record<string, boolean>>({});
  const loadedChildren = ref<Record<string, ListRow[]>>({});

  provide('listKey', props.listKey);
  provide('columnVisibility', columnVisibility.value);

  const registerColumn = (col: ListColumnConfig) => {
    const idx = columns.value.findIndex((c) => c.id === col.id);
    if (idx === -1) {
      columns.value.push({ ...col, customSort: props.backendSortable && col.sortable !== false });
    } else {
      columns.value[idx] = { ...col, customSort: props.backendSortable && col.sortable !== false };
    }
  };

  const updateColumn = (col: ListColumnConfig) => {
    const idx = columns.value.findIndex((c) => c.id === col.id);
    if (idx !== -1) {
      columns.value[idx] = { ...col, customSort: props.backendSortable && col.sortable !== false };
    }
  };

  const unregisterColumn = (id: string) => {
    columns.value = columns.value.filter((c) => c.id !== id);
  };

  provide(LIST_TABLE_KEY, {
    registerColumn,
    updateColumn,
    unregisterColumn,
  });

  interface OptionalRoute {
    query: Record<string, unknown>;
  }
  interface OptionalRouter {
    replace: (location: { query: Record<string, unknown> }) => Promise<unknown>;
  }
  const instance = getCurrentInstance();
  const route = (instance?.appContext.config.globalProperties.$route ?? null) as OptionalRoute | null;
  const router = (instance?.appContext.config.globalProperties.$router ?? null) as OptionalRouter | null;

  const getRowId = (row: ListRow, fallbackIndex: number): string => {
    const raw = row[props.rowKey];
    if (raw !== undefined && raw !== null) return String(raw);
    return `row-${fallbackIndex}`;
  };

  const visibleColumns = computed<ListColumnConfig[]>(() => {
    return columns.value.filter((col) => {
      const fullKey = `${props.listKey}@${col.columnKey}`;
      if (col.columnKey && columnVisibility.value[fullKey] !== undefined) {
        return columnVisibility.value[fullKey];
      }
      return col.visible;
    });
  });

  const totalColumnCount = computed(() => {
    let count = visibleColumns.value.length;
    if (props.selectable) count += 1;
    if (props.isTree) count += 1;
    if (props.hasConfigurableColumns && props.showTableHeader && editableColumns.value.length > 0) {
      count += 1;
    }
    return Math.max(1, count);
  });

  const savedDefaultSort = computed(() => {
    const sort =
      props.listKey && hasSavedSort(props.listKey) ? getListSort(props.listKey) : props.defaultSort;
    if (sort && sort.prop && (sort.order === 'ascending' || sort.order === 'descending')) {
      return { prop: sort.prop, order: sort.order };
    }
    return undefined;
  });

  const rawRows = computed<ListRow[]>(() => (props.data || []) as ListRow[]);

  const filteredData = computed<ListRow[]>(() => {
    if (!isMounted.value || !rawRows.value.length) return [];
    const res = props.searchFunction
      ? rawRows.value.filter((a) => props.searchFunction(a, searchBarInput.value))
      : rawRows.value;
    return applyFiltersToList(res, filter.value, filterConfig.value) as ListRow[];
  });

  const sortedData = computed<ListRow[]>(() => {
    const sort = currentSort.value;
    if (!sort || !sort.prop || !sort.order || props.backendSortable) {
      return filteredData.value;
    }
    const col = columns.value.find((c) => c.sortProp === sort.prop || c.columnKey === sort.prop);
    return orderBy(filteredData.value, sort.prop, sort.order, col?.sortMethod, col?.sortBy);
  });

  const isRemoteData = computed(() => Boolean(props.total && props.total > 0));

  const paginatedData = computed<ListRow[]>(() => {
    if (isRemoteData.value && rawRows.value.length) return rawRows.value;
    if (!sortedData.value.length) return [];
    return sortedData.value.slice(
      (currentPage.value - 1) * props.pageSize,
      currentPage.value * props.pageSize
    );
  });

  const displayedData = computed<ListRow[]>(() =>
    props.showPagination ? paginatedData.value : sortedData.value
  );

  const flattenTreeRows = (rows: ListRow[], level: number, prefix: string): RenderedRowEntry[] => {
    const output: RenderedRowEntry[] = [];
    rows.forEach((row, idx) => {
      const id = getRowId(row, idx);
      const key = `${prefix}${id}`;
      output.push({ key, row, index: output.length, level });
      if (props.isTree && expandedKeys.value[id]) {
        const inlineChildren = Array.isArray(row.children) ? (row.children as ListRow[]) : [];
        const lazyChildren = loadedChildren.value[id] ?? [];
        const children = lazyChildren.length > 0 ? lazyChildren : inlineChildren;
        if (children.length > 0) {
          output.push(...flattenTreeRows(children, level + 1, `${key}/`));
        }
      }
    });
    return output;
  };

  const renderedRows = computed<RenderedRowEntry[]>(() => {
    if (!props.isTree) {
      return displayedData.value.map((row, index) => ({
        key: getRowId(row, index),
        row,
        index,
        level: 0,
      }));
    }
    return flattenTreeRows(displayedData.value, 0, '');
  });

  const selectableDisplayedRows = computed<ListRow[]>(() => {
    return renderedRows.value
      .filter((entry) => canToggleRowSelection(entry.row, entry.index))
      .map((entry) => entry.row);
  });

  const allVisibleSelected = computed(() => {
    if (selectableDisplayedRows.value.length === 0) return false;
    return selectableDisplayedRows.value.every((row) => isRowSelected(row));
  });

  const someVisibleSelected = computed(() => {
    return selectableDisplayedRows.value.some((row) => isRowSelected(row));
  });

  watch([allVisibleSelected, someVisibleSelected, selectAllCheckboxRef], () => {
    if (selectAllCheckboxRef.value) {
      selectAllCheckboxRef.value.indeterminate = someVisibleSelected.value && !allVisibleSelected.value;
    }
  });

  const currentTotal = computed(() => props.total || filteredData.value.length);
  const filterCount = computed(() => Object.keys(filter.value).length);

  const formsattedListCount = computed(() => {
    if (props.total) return currentTotal.value;
    if (filterCount.value !== 0 || searchBarInput.value !== '') {
      return `${filteredData.value.length} / ${rawRows.value.length}`;
    }
    return filteredData.value.length;
  });

  const hasAvailableFilters = computed(() => Object.keys(filterConfig.value).length > 0);

  const scopedContextualMenuItems = computed(() =>
    props.listActions
      .filter(
        (item) =>
          !item.filterFunc || (contextualMenuTarget.value && item.filterFunc(contextualMenuTarget.value))
      )
      .map((item) => getScopedContextualMenuItem(item))
  );

  const showHeaderRight = computed(() => props.showCounts && !props.showPagination);

  const computedCurrentSort = computed(() => {
    if (!currentSort.value) return undefined;
    const { prop, order } = currentSort.value;
    const key = `${prop}#${order}`;
    return { value: key, prop, order };
  });

  const computedSortOptions = computed(() =>
    props.sortOptions.map((option) => {
      const { label, prop, order } = option;
      const key = `${prop}#${order}`;
      return { label, key, value: { value: key, prop, order } };
    })
  );

  const isRowSelected = (row: ListRow): boolean => {
    if (props.reserveSelection && props.rowKey && row[props.rowKey] !== undefined) {
      return selection.value.some((s) => s[props.rowKey] === row[props.rowKey]);
    }
    return selection.value.includes(row);
  };

  const canToggleRowSelection = (row: ListRow, index = 0): boolean => {
    return props.selectable && (!props.selectableFilter || props.selectableFilter(row, index));
  };

  const toggleRowSelection = (row: ListRow, selected?: boolean) => {
    const currentlySelected = isRowSelected(row);
    const nextSelected = selected !== undefined ? selected : !currentlySelected;
    if (nextSelected && !currentlySelected) {
      selection.value = [...selection.value, row];
    } else if (!nextSelected && currentlySelected) {
      selection.value = selection.value.filter((item) => {
        if (props.reserveSelection && props.rowKey && row[props.rowKey] !== undefined) {
          return item[props.rowKey] !== row[props.rowKey];
        }
        return item !== row;
      });
    }
    emit('selection-change', selection.value);
  };

  const clearSelection = () => {
    selection.value = [];
    emit('selection-change', selection.value);
  };

  const toggleAllSelection = () => {
    if (allVisibleSelected.value) {
      if (props.reserveSelection) {
        const visibleIds = new Set(selectableDisplayedRows.value.map((r) => r[props.rowKey]));
        selection.value = selection.value.filter((item) => !visibleIds.has(item[props.rowKey]));
      } else {
        selection.value = [];
      }
    } else {
      const next = props.reserveSelection ? [...selection.value] : [];
      for (const row of selectableDisplayedRows.value) {
        const exists = next.some((item) =>
          props.reserveSelection && props.rowKey && row[props.rowKey] !== undefined
            ? item[props.rowKey] === row[props.rowKey]
            : item === row
        );
        if (!exists) next.push(row);
      }
      selection.value = next;
    }
    emit('selection-change', selection.value);
  };

  const selectAll = () => {
    toggleAllSelection();
  };

  const onSelectionChange = (newSelection: ListRow[]) => {
    selection.value = [...newSelection];
    emit('selection-change', selection.value);
  };

  const onSelectAllAcrossPages = () => {
    onSelectionChange(rawRows.value);
  };

  const onCheckboxToggle = (row: ListRow, event: Event) => {
    const checked = (event.target as HTMLInputElement).checked;
    toggleRowSelection(row, checked);
  };

  const getSortProp = (col: ListColumnConfig): string => col.sortProp || col.columnKey;

  const isColumnSorted = (col: ListColumnConfig, order: 'ascending' | 'descending'): boolean => {
    const prop = getSortProp(col);
    return currentSort.value?.prop === prop && currentSort.value?.order === order;
  };

  const getAriaSort = (col: ListColumnConfig): 'ascending' | 'descending' | 'none' | undefined => {
    if (col.sortable === false) return undefined;
    if (isColumnSorted(col, 'ascending')) return 'ascending';
    if (isColumnSorted(col, 'descending')) return 'descending';
    return 'none';
  };

  const handleHeaderSortClick = (col: ListColumnConfig) => {
    const prop = getSortProp(col);
    const nextOrder =
      currentSort.value?.prop === prop && currentSort.value.order === 'ascending'
        ? 'descending'
        : 'ascending';
    sort(prop, nextOrder);
  };

  const sort = (prop: string, order: string) => {
    onSortChange({ prop, order });
  };

  const updateTableSort = (sortPayload: { prop: string; order: string }) => {
    if (!sortPayload) return;
    sort(sortPayload.prop, sortPayload.order);
  };

  const onSortChange = (event: { prop: string | null; order: string | null }) => {
    const prop = event.prop ?? '';
    const order = event.order ?? '';
    if (props.listKey) setSort({ list: props.listKey, value: { prop, order } });
    currentSort.value = { prop, order };
    emit('sort-change', event);
    setDefaultPage(1);
    onChange();
  };

  const hasTreeChildren = (row: ListRow): boolean => {
    if (Array.isArray(row.children) && row.children.length > 0) return true;
    return Boolean(row.hasChildren);
  };

  const isTreeExpanded = (row: ListRow): boolean => {
    return Boolean(expandedKeys.value[getRowId(row, 0)]);
  };

  const toggleTreeRow = (row: ListRow, level: number) => {
    const id = getRowId(row, 0);
    const next = !expandedKeys.value[id];
    expandedKeys.value = { ...expandedKeys.value, [id]: next };

    if (next && props.load && !loadedChildren.value[id] && !Array.isArray(row.children)) {
      props.load(row, { expanded: next, loading: true, level }, (children) => {
        loadedChildren.value = { ...loadedChildren.value, [id]: children };
      });
    }
    emit('expand-change', row, next);
  };

  const getCellSpan = (row: ListRow, rowIndex: number, col: ListColumnConfig, colIdx: number): SpanResult => {
    if (!props.spanMethod) return { rowspan: 1, colspan: 1 };
    const res = props.spanMethod({ row, rowIndex, column: col, columnIndex: colIdx });
    if (Array.isArray(res)) {
      return { rowspan: res[0] ?? 1, colspan: res[1] ?? 1 };
    }
    if (res && typeof res === 'object') {
      return { rowspan: res.rowspan, colspan: res.colspan };
    }
    return { rowspan: 1, colspan: 1 };
  };

  const shouldSkipCell = (row: ListRow, rowIndex: number, col: ListColumnConfig, colIdx: number): boolean => {
    const span = getCellSpan(row, rowIndex, col, colIdx);
    return span.rowspan === 0 || span.colspan === 0;
  };

  const getCellText = (row: ListRow, prop: string): string => {
    const val = row[prop];
    return val === undefined || val === null ? '' : String(val);
  };

  const rowClassNameWrapper = (row: ListRow, rowIndex: number): string => {
    return props.rowClassName ? props.rowClassName({ row, rowIndex }) : '';
  };

  const onScroll = (evt: WheelEvent) => {
    emit('scroll');
    if (evt.deltaY > 0) checkScrolledToBottom();
    rowButtonsVisible.value = false;
    isScrolling.value = true;
    if (scrollingTimeout.value) clearTimeout(scrollingTimeout.value);
    scrollingTimeout.value = setTimeout(() => {
      isScrolling.value = false;
    }, 150);
  };

  const checkScrolledToBottom = () => {
    const wrapper = tableWrapperRef.value;
    const BOTTOM_OFFSET = 150;
    if (wrapper) {
      const heightTableWrapper = wrapper.scrollHeight - wrapper.offsetHeight;
      if (wrapper.scrollTop + BOTTOM_OFFSET > heightTableWrapper) {
        emit('scrolled-to-bottom');
      }
    }
  };

  const setDefaultPage = (page: number) => {
    defaultPage.value = page;
    currentPage.value = page;
    paginationKey.value = generateId();
  };

  const onLeaveRowButtons = (event: MouseEvent) => {
    const relatedTarget = event.relatedTarget as HTMLElement | null;
    if (
      !relatedTarget?.classList.contains('u-list-row-buttons') &&
      relatedTarget?.tagName?.toLowerCase() !== 'td'
    ) {
      rowButtonsVisible.value = false;
      oldRowNodeHover.value?.classList.remove('color-hover');
    }
  };

  const onRowHover = (row: ListRow, event: MouseEvent) => {
    const tr = event.currentTarget as HTMLElement | null;
    if (oldRowNodeHover.value && tr !== oldRowNodeHover.value) {
      oldRowNodeHover.value.classList.remove('color-hover');
      rowButtonsVisible.value = false;
    }
    if (!isScrolling.value && tr) {
      showRowButtons(row, tr);
    }
  };

  const onCellHover = (row: ListRow, event: MouseEvent) => {
    const cell = event.currentTarget as HTMLElement | null;
    const rowEl = cell?.parentNode instanceof HTMLElement ? cell.parentNode : null;
    if (oldRowNodeHover.value && rowEl !== oldRowNodeHover.value) {
      oldRowNodeHover.value.classList.remove('color-hover');
      rowButtonsVisible.value = false;
    }
    if (!isScrolling.value && rowEl) {
      showRowButtons(row, rowEl);
    }
  };

  const onMouseLeaveList = (event: MouseEvent) => {
    const relatedTarget = event.relatedTarget as Element | null;
    if (
      !relatedTarget?.classList.contains('u-list-row-buttons') &&
      !['button', 'svg', 'path', 'td'].includes(relatedTarget?.nodeName?.toLowerCase() || '')
    ) {
      rowButtonsVisible.value = false;
      oldRowNodeHover.value?.classList.remove('color-hover');
    }
  };

  const showRowButtons = (row: ListRow, rowElement: HTMLElement) => {
    currentRowHover.value = row;
    oldRowNodeHover.value = rowElement;
    rowElement.classList.add('color-hover');
    const wrapper = tableWrapperRef.value;
    if (!wrapper) {
      rowButtonsVisible.value = false;
      return;
    }
    const posTab = wrapper.getBoundingClientRect();
    const rowRect = rowElement.getBoundingClientRect();
    hoverElementPosition.value = rowRect;
    const isRowInTable = Math.trunc(rowRect.top) >= Math.trunc(posTab.top);
    const isRowWithinTable = Math.trunc(rowRect.bottom) <= Math.trunc(posTab.bottom);
    rowButtonsVisible.value = isRowInTable && isRowWithinTable;
  };

  const getScopedContextualMenuItem = (item: ListActionItem): ContextualMenuItem => {
    const res: ContextualMenuItem = {
      label: item.label ?? '',
    };
    if (item.icon) res.icon = item.icon;
    if (item.onClick) {
      res.onClick = () => {
        if (item.multiTarget) {
          const target = contextualMenuTarget.value ? [contextualMenuTarget.value] : [];
          item.onClick?.(target, rightClickEvent.value);
        } else {
          item.onClick?.(contextualMenuTarget.value, rightClickEvent.value);
        }
      };
    }
    if (item.children) {
      res.children = item.children.map((child) => getScopedContextualMenuItem(child));
    }
    return res;
  };

  const onRowClick = (row: ListRow, event: MouseEvent) => {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest('button, a, input')) return;
    let rowNode: HTMLElement | null = target;
    while (rowNode && !rowNode.classList.contains('u-list-row')) {
      rowNode = rowNode.parentNode instanceof HTMLElement ? rowNode.parentNode : null;
    }
    if (rowNode) showRowButtons(row, rowNode);
    if (canToggleRowSelection(row)) toggleRowSelection(row);
    emit('row-click', row);
  };

  const onRowRightClick = (row: ListRow, event: MouseEvent) => {
    if ((event.target as HTMLElement).matches('.u-list-row-buttons, .u-list-row-buttons *')) return;
    if (scopedContextualMenuItems.value.length > 0) {
      if (canToggleRowSelection(row)) {
        clearSelection();
        toggleRowSelection(row, true);
      }
      rightClickEvent.value = event;
      contextualMenuTarget.value = row;
      contextualMenu.value?.showMenu({ x: event.clientX, y: event.clientY });
      event.preventDefault();
    }
    emit('row-rightclick', row, event);
  };

  const onRowDoubleClick = (row: ListRow) => {
    emit('row-dblclick', row);
  };

  const onPaginationPageChange = (page: number) => {
    currentPage.value = page;
    onChange();
  };

  const onSettingsClick = () => {
    nextTick(() => columnSettingsPopper.value?.showSettings());
  };

  const onClearFilters = () => {
    filter.value = {};
    searchBarInput.value = '';
    onFilterChange();
  };

  const onSettingsExit = () => {
    setTimeout(() => {
      isSettingsPopperActive.value = false;
    }, 100);
  };

  const onColumnVisibilityChange = (column: string, value: boolean) => {
    columnVisibility.value[column] = value;
    setVisibility({
      column,
      value: value ? LIST_COLUMN_VISIBILITY.VISIBLE : LIST_COLUMN_VISIBILITY.INVISIBLE,
    });
  };

  const xPosActionBtn = (): number => {
    const posTab = tableRef.value?.getBoundingClientRect();
    return posTab ? window.innerWidth - posTab.right + 30 : 0;
  };

  const onChange = (timeout = 50) => {
    if (!onChangeDebouncer.value) {
      onChangeDebouncer.value = debounce(async () => {
        if (route && props.storeFiltersUrl) {
          const query = { ...route.query };
          let shouldChangeRoute = false;
          if (query.page) {
            if (currentPage.value === 1) {
              delete query.page;
              shouldChangeRoute = true;
            } else if (String(query.page) !== currentPage.value.toString()) {
              query.page = currentPage.value.toString();
              shouldChangeRoute = true;
            }
          } else if (currentPage.value !== 1) {
            query.page = currentPage.value.toString();
            shouldChangeRoute = true;
          }
          if (shouldChangeRoute && router) await router.replace({ query }).catch(() => {});
        }
        const filters: Record<string, unknown> = {};
        for (const key of Object.keys(filter.value)) {
          if (filterConfig.value[key]) {
            filters[String(filterConfig.value[key].property)] = {
              type: filterConfig.value[key].type,
              value: filter.value[key],
            };
          }
        }
        emit('change', {
          page: currentPage.value,
          size: props.pageSize,
          sort: currentSort.value,
          q: searchBarInput.value || null,
          filters,
        });
      }, timeout);
    }
    onChangeDebouncer.value?.();
  };

  const onFilterChange = () => {
    if (!filterChangeDebouncer.value) {
      filterChangeDebouncer.value = debounce(
        async () => {
          emit('filter-change', JSON.parse(JSON.stringify(filter.value)));
          await onFilterOrSearchChange();
        },
        isRemoteData.value ? 800 : 250
      );
    }
    filterChangeDebouncer.value?.();
  };

  const onSearchChange = (search: string) => {
    if (!searchChangeDebouncer.value) {
      searchChangeDebouncer.value = debounce(async () => {
        emit('search-change', search);
        await onFilterOrSearchChange();
      }, 250);
    }
    searchChangeDebouncer.value?.();
  };

  const onFilterOrSearchChange = async () => {
    setDefaultPage(1);
    onChange(700);
    if (props.storeFiltersUrl) {
      await clearURLFilters();
      await setFiltersInUrl();
    }
  };

  const getFilterUrlKey = (filterKey: string) => `f_${filterKey}`;

  const parseDateFilterValue = (content: Array<string | null>) => {
    if (!content || content.length !== 2 || (content[0] === null && content[1] === null)) {
      return [null, null];
    }
    const res = [
      content[0] === null ? null : new Date(content[0]),
      content[1] === null ? null : new Date(content[1]),
    ];
    if ((res[0] && Number.isNaN(res[0].getTime())) || (res[1] && Number.isNaN(res[1].getTime()))) {
      throw new Error('Invalid date');
    }
    return res;
  };

  const parseFiltersFromUrl = (): Record<string, unknown> => {
    const res: Record<string, unknown> = {};
    if (!route?.query) return res;
    for (const key of Object.keys(filterConfig.value)) {
      const urlKey = getFilterUrlKey(key);
      if (route.query[urlKey]) {
        try {
          if (filterConfig.value[key].type === 'daterange') {
            const content = JSON.parse(String(route.query[urlKey])) as Array<string | null>;
            res[key] = parseDateFilterValue(content);
          } else {
            res[key] = JSON.parse(String(route.query[urlKey]));
          }
        } catch {
          dsLogger.error(`Could not parse filter key ${key}`);
        }
      }
    }
    return res;
  };

  const parseSearchInputFromUrl = () => {
    return route?.query?.['list-search'] ? String(route.query['list-search']) : '';
  };

  const parsePageFromUrl = () => {
    return route?.query?.page ? Number.parseInt(String(route.query.page), 10) : 1;
  };

  const clearURLFilters = async () => {
    if (!route?.query) return;
    const query = { ...route.query };
    let hasChanged = false;
    for (const key of Object.keys(filterConfig.value)) {
      const urlKey = getFilterUrlKey(key);
      if (query[urlKey]) {
        delete query[urlKey];
        hasChanged = true;
      }
    }
    if (query['list-search']) {
      delete query['list-search'];
      hasChanged = true;
    }
    if (hasChanged && router) await router.replace({ query }).catch(() => {});
  };

  const setFiltersInUrl = async () => {
    if (!route?.query) return;
    const query = { ...route.query };
    let hasChanged = false;
    for (const key of Object.keys(filter.value)) {
      const value = filter.value[key];
      if (value !== null) {
        hasChanged = true;
        if (filterConfig.value[key]?.type === 'daterange' && Array.isArray(value)) {
          const dates = [
            (value[0] as Date | null)?.toISOString().substring(0, 10),
            (value[1] as Date | null)?.toISOString().substring(0, 10),
          ];
          query[getFilterUrlKey(key)] = JSON.stringify(dates);
        } else {
          query[getFilterUrlKey(key)] = JSON.stringify(value);
        }
      }
    }
    if (!searchBarInput.value && query['list-search']) {
      delete query['list-search'];
      hasChanged = true;
    }
    if (searchBarInput.value && searchBarInput.value !== query['list-search']) {
      query['list-search'] = searchBarInput.value;
      hasChanged = true;
    }
    if (hasChanged && router) await router.replace({ query }).catch(() => {});
  };

  const generateFilterConfig = (): Record<string, FilterConfig & Record<string, unknown>> => {
    const res: Record<string, FilterConfig & Record<string, unknown>> = {
      ...(props.extraFilterConfig as Record<string, FilterConfig & Record<string, unknown>>),
    };
    for (const col of columns.value) {
      const meta = col.filterMeta;
      if (meta && meta.filterable !== false && col.columnKey && meta.filterType) {
        const entry: FilterConfig & Record<string, unknown> = {
          type: meta.filterType,
          property: meta.filterProperty ?? col.columnKey,
          label: meta.filterLabel || dsT(col.columnKey),
        };
        if (meta.filterFunction) {
          entry.function = meta.filterFunction as FilterConfig['function'];
        }
        if (meta.filterConfig) Object.assign(entry, meta.filterConfig);
        res[col.columnKey] = entry;
      }
    }
    return res;
  };

  const initializeEditableColumns = () => {
    if (!props.hasConfigurableColumns || !props.showTableHeader) {
      editableColumns.value = [];
      return;
    }
    editableColumns.value = columns.value
      .filter((col) => Boolean(col.columnKey))
      .map((col) => {
        const key = col.columnKey;
        defaultVisibility.value[key] = col.columnDefaultVisibility || LIST_COLUMN_VISIBILITY.VISIBLE;
        if (props.listKey) {
          const fullKey = `${props.listKey}@${key}`;
          columnVisibility.value[fullKey] = hasSavedVisibility(fullKey)
            ? isColumnVisible(fullKey)
            : defaultVisibility.value[key] !== LIST_COLUMN_VISIBILITY.INVISIBLE;
        }
        return { key, label: col.label || key };
      });
  };

  watch(
    columns,
    () => {
      initializeEditableColumns();
      filterConfig.value = generateFilterConfig();
    },
    { deep: true }
  );

  onMounted(() => {
    initializeEditableColumns();
    filterConfig.value = generateFilterConfig();
    filter.value = parseFiltersFromUrl();
    searchBarInput.value = parseSearchInputFromUrl();
    emit('filter-change', filter.value);
    const initialSort = currentSort.value || savedDefaultSort.value;
    if (initialSort && initialSort.prop && initialSort.order) {
      updateTableSort({ prop: initialSort.prop, order: initialSort.order });
    }
    setTimeout(() => {
      isMounted.value = true;
      setDefaultPage(parsePageFromUrl() || 1);
      onChange();
    }, 50);
  });

  onBeforeUnmount(() => {
    if (scrollingTimeout.value) {
      clearTimeout(scrollingTimeout.value);
    }
  });

  defineExpose({
    clearSelection,
    toggleRowSelection,
    toggleAllSelection,
    sort,
  });
</script>

<style lang="scss">
  .u-list-wrapper {
    display: flex;
    position: relative;
    flex-direction: column;
    height: 100%;
    overflow: hidden;

    .filter-fade-enter-active {
      transition: all 0.33s ease-in-out 0s;
    }

    .filter-fade-leave-active {
      transition: all 0.35s ease-in-out 0s;
    }

    .filter-fade-enter-active,
    .filter-fade-leave-active {
      transform: scaleY(1);
      max-height: 250px;
    }

    .filter-fade-enter,
    .filter-fade-leave-to {
      transform: scaleY(0);
      max-height: 0;
    }

    .u-list-row-buttons {
      display: flex;
      align-items: center;
      gap: 8px;
      right: 20px;
      text-align: right;
      white-space: nowrap;

      & > :first-child {
        margin-left: 10px;
      }

      & > :last-child {
        margin-right: 10px;
      }
    }

    .header-wrapper {
      position: relative;
      transition: margin-bottom 0.25s ease-in-out 0.1s;

      &.-filter-active {
        transition: margin-bottom 0.18s ease-in-out 0.1s;
        margin-bottom: -75px;
      }

      &.-show-header-right .header .search-bar {
        max-width: 360px;
      }

      .header {
        display: flex;
        justify-content: space-between;
        z-index: 2;
        padding: 20px;
        width: 100%;
        gap: 12px;

        .header-right {
          display: flex;
          align-items: center;
          gap: 12px;

          .numbers-size {
            margin: 0;

            p {
              margin: 0;
            }
          }
        }

        .header-left {
          display: flex;
          flex-grow: 1;
          align-items: center;
          gap: 12px;

          .selection-count {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100%;
            padding: 0 12px;
            border-radius: 4px;
            font-size: var(--paragraph-03);
            color: var(--color-neutral-800);
            border: 1px solid var(--color-neutral-300);
            background: var(--color-neutral-50);

            &.-with-selection {
              font-weight: 700;
              color: var(--color-neutral-900);
              border: 1px solid var(--color-primary-500);
              background: var(--color-white);
            }
          }

          .search-bar {
            flex: 1;

            .main-input {
              padding-left: 0;
            }

            .filter-icon {
              display: flex;
              align-items: center;
              z-index: 2;
              border: 0;
              border-radius: 0 3px 3px 0;
              background: var(--color-neutral-600);
              height: 100%;
              cursor: pointer;

              p {
                margin: 0;
                padding: 4px;
                color: var(--color-white);
                font-weight: 500;
              }
            }
          }
        }
      }

      .u-filter {
        position: relative;
        top: -77px;
        transform-origin: top center;
        z-index: 6;
      }
    }

    .u-list-container {
      position: relative;
      flex-grow: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      .column-settings-button-wrapper {
        position: absolute;
        right: 0;
        z-index: 3;
        background-color: var(--color-neutral-100);
        padding: 13px;
        padding-right: 30px;
      }

      .u-list__body-wrapper {
        flex: 1;
        overflow: auto;
      }

      .u-list__table {
        width: 100%;
        border-collapse: collapse;
        background: inherit;

        &.-bordered {
          th,
          td {
            border: 1px solid var(--color-neutral-300);
          }
        }

        &.-cursor-pointer .u-list__body .u-list-row {
          cursor: pointer;
        }
      }

      .u-list__th {
        position: sticky;
        top: 0;
        z-index: 2;
        min-height: 57px;
        padding: 10px 8px;
        border-bottom: 1px solid var(--color-neutral-300);
        background: var(--color-neutral-100);
        color: var(--color-neutral-800);
        font-weight: 600;

        &.align-left .cell {
          justify-content: flex-start;
          text-align: left;
        }

        &.align-right .cell {
          justify-content: flex-end;
          text-align: right;
        }

        &.align-center .cell {
          justify-content: center;
          text-align: center;
        }

        &:first-child .cell {
          padding-left: 20px;
        }
      }

      .u-list__sort-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: 2px;
        }

        &.ascending .caret-wrapper {
          border: 1px solid var(--color-primary-500);
          border-radius: 50%;
          width: 18px;
          height: 18px;

          .sort-caret.descending {
            display: none;
          }

          .sort-caret.ascending {
            top: 2px;
            left: 3px;
            border-bottom-color: var(--color-primary-500);
          }
        }

        &.descending .caret-wrapper {
          border: 1px solid var(--color-primary-500);
          border-radius: 50%;
          width: 18px;
          height: 18px;

          .sort-caret.ascending {
            display: none;
          }

          .sort-caret.descending {
            bottom: 2px;
            left: 3px;
            border-top-color: var(--color-primary-500);
          }
        }
      }

      .caret-wrapper {
        position: relative;
        flex-shrink: 0;
        width: 18px;
        height: 24px;
      }

      .sort-caret {
        position: absolute;
        left: 4px;
        border: solid 5px transparent;
        pointer-events: none;

        &.ascending {
          top: 2px;
          border-bottom-color: var(--color-neutral-300);
        }

        &.descending {
          bottom: 2px;
          border-top-color: var(--color-neutral-300);
        }
      }

      .u-list__td {
        height: 48px;
        padding: 8px;
        border-bottom: 1px solid var(--color-neutral-300);
        background: var(--color-white);
        color: var(--color-neutral-800);
        font-size: var(--paragraph-03);

        &.align-left {
          text-align: left;
        }

        &.align-right {
          text-align: right;
        }

        &.align-center {
          text-align: center;
        }

        &:first-child .cell {
          padding-left: 20px;
        }
      }

      .u-list__body .u-list-row {
        &:hover > td,
        &.color-hover > td {
          background-color: var(--color-neutral-100);
        }

        &.u-list-row--level-1:not(.color-hover) > td {
          background-color: var(--color-neutral-100);
        }
      }

      .u-list__checkbox {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--color-primary-button-bg, var(--color-blue-700));
        cursor: pointer;

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: var(--ds-focus-offset);
        }
      }

      .u-list__expand-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--color-neutral-700);
        cursor: pointer;

        svg {
          transition: transform 0.2s ease;

          &.-expanded {
            transform: rotate(90deg);
          }
        }

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: 1px;
        }
      }

      .cell {
        display: flex;
        align-items: center;
        word-break: break-word;
        color: var(--color-neutral-800);
        font-size: var(--paragraph-03);

        span,
        div,
        strong,
        a {
          font-size: var(--paragraph-03);
        }
      }

      .u-list__empty-cell {
        padding: 40px 16px;
        text-align: center;
      }

      .u-list__empty-text {
        line-height: normal;

        p {
          margin: 15px 0 5px;
          color: var(--color-neutral-500);
        }

        img.empty_image {
          height: clamp(120px, 14vh, 200px);
        }

        .clear-filters-btn {
          border: 0;
          background: transparent;
          padding: 0;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
      }
    }
  }

  .selection-summary {
    display: flex;
    flex-direction: column;

    .selection-summary-item {
      display: flex;
      align-items: center;
      gap: 16px;

      &:not(:first-child) {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid var(--color-neutral-300);
      }

      .delete-selection-button {
        margin-left: auto;
        height: 30px;
        width: 30px;
        min-height: 30px;
        min-width: 30px;
        padding: 0;
      }
    }
  }
</style>
