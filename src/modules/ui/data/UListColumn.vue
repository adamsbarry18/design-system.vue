<template>
  <span v-if="false" />
</template>

<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    ref,
    useAttrs,
    useSlots,
    watch,
    type PropType,
  } from 'vue';
  import { LIST_COLUMN_VISIBILITY } from '@/libs/utils/List';
  import { getDsLocale } from '@/lib/i18n';
  import { generateId } from '@/lib/id';
  import { LIST_TABLE_KEY, type ListColumnConfig } from './UList.vue';

  const props = defineProps({
    columnKey: { type: String, required: true },
    columnDefaultVisibility: {
      type: String,
      default: LIST_COLUMN_VISIBILITY.ALWAYS,
      validator: (item: string) =>
        [
          LIST_COLUMN_VISIBILITY.ALWAYS,
          LIST_COLUMN_VISIBILITY.VISIBLE,
          LIST_COLUMN_VISIBILITY.INVISIBLE,
        ].includes(item),
    },
    label: { type: String, default: undefined },
    className: { type: String, default: undefined },
    sortable: { type: [Boolean, String] as PropType<boolean | string>, default: false },
    sortProp: { type: String, default: undefined },
    sortMethod: {
      type: Function as PropType<
        ((a: Record<string, unknown>, b: Record<string, unknown>) => number) | undefined
      >,
      default: undefined,
    },
    sortBy: { type: String, default: undefined },
    width: { type: String, default: undefined },
    type: { type: String, default: undefined },
    minWidth: { type: String, default: undefined },
    align: { type: String, default: 'center' },
    headerClass: { type: String, default: '' },
  });

  const attrs = useAttrs();
  const slots = useSlots();
  const tableContext = inject(LIST_TABLE_KEY, null);
  const listKey = inject('listKey', '');
  const columnVisibility = inject('columnVisibility', {} as Record<string, boolean>);

  const columnId = generateId('u-list-col');
  const hasCustomSort = ref(false);

  const isVisible = computed(() => {
    const fullKey = `${listKey}@${props.columnKey}`;
    if (props.columnKey && columnVisibility[fullKey] !== undefined) {
      return columnVisibility[fullKey];
    }
    return true;
  });

  const defaultSortMethod = (a: Record<string, unknown>, b: Record<string, unknown>): number => {
    if (!props.sortProp) return 0;

    const aHas = Object.prototype.hasOwnProperty.call(a, props.sortProp);
    const bHas = Object.prototype.hasOwnProperty.call(b, props.sortProp);
    if (!aHas && !bHas) return 0;
    if (!aHas) return -1;
    if (!bHas) return 1;

    const aVal = a[props.sortProp];
    const bVal = b[props.sortProp];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return aVal.localeCompare(bVal, getDsLocale(), { numeric: true });
    }
    if (aVal === bVal) return 0;
    return String(aVal) > String(bVal) ? 1 : -1;
  };

  const sortMethodFunction = computed(() => {
    if (hasCustomSort.value) return undefined;
    return props.sortMethod ?? defaultSortMethod;
  });

  const buildConfig = (): ListColumnConfig => ({
    id: columnId,
    columnKey: props.columnKey,
    columnDefaultVisibility: props.columnDefaultVisibility,
    label: props.label,
    className: props.className,
    sortable: hasCustomSort.value ? 'custom' : props.sortable,
    sortProp: props.sortProp,
    sortMethod: sortMethodFunction.value,
    sortBy: hasCustomSort.value ? undefined : props.sortBy,
    width: props.width,
    type: props.type,
    minWidth: props.minWidth,
    align: props.align,
    headerClass: props.headerClass,
    visible: isVisible.value,
    customSort: hasCustomSort.value,
    filterMeta: {
      filterable: attrs.filterable as boolean | undefined,
      filterType: (attrs.filterType ?? attrs['filter-type']) as string | undefined,
      filterProperty: (attrs.filterProperty ?? attrs['filter-property']) as string | undefined,
      filterLabel: (attrs.filterLabel ?? attrs['filter-label']) as string | undefined,
      filterFunction: attrs.filterFunction ?? attrs['filter-function'],
      filterConfig: (attrs.filterConfig ?? attrs['filter-config']) as Record<string, unknown> | undefined,
    },
    renderDefault: slots.default ? (scope) => slots.default?.(scope) : undefined,
    renderHeader: slots.header ? () => slots.header?.() : undefined,
  });

  function setCustomSort(value: boolean) {
    hasCustomSort.value = value;
  }

  onMounted(() => {
    tableContext?.registerColumn(buildConfig());
  });

  watch(
    [
      () => props.columnKey,
      () => props.label,
      () => props.className,
      () => props.sortable,
      () => props.sortProp,
      () => props.sortBy,
      () => props.width,
      () => props.minWidth,
      () => props.align,
      () => props.headerClass,
      isVisible,
      hasCustomSort,
    ],
    () => {
      tableContext?.updateColumn(buildConfig());
    }
  );

  onBeforeUnmount(() => {
    tableContext?.unregisterColumn(columnId);
  });

  defineExpose({
    setCustomSort,
  });
</script>

<style lang="scss">
  .u-list-wrapper .u-list__th {
    .u-list-column-header {
      padding: 0;
      max-height: 52px;
      text-transform: uppercase;
      line-height: 16px;
      white-space: normal;
      word-break: normal;
      font-size: var(--caption);
    }
  }
</style>
