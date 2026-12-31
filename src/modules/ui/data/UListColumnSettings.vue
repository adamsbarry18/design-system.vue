<template>
  <u-popper v-model:visible="show" placement="bottom-start" :width="230" trigger="click">
    <div class="u-list-column-settings">
      <div class="column-list -custom-scrollbar">
        <u-tooltip
          v-for="column in columns"
          :key="column.key"
          placement="left"
          tooltip-class="column-settings-info"
        >
          <div class="column-item">
            <label class="column-checkbox" :class="{ '-disabled': isLocked(column.key) }">
              <input
                type="checkbox"
                class="column-checkbox__input"
                :checked="values[column.key]"
                :disabled="isLocked(column.key)"
                @change="onChecked(($event.target as HTMLInputElement).checked, column.key)"
              />
              <span class="column-checkbox__label">{{ column.label }}</span>
            </label>
          </div>
          <template #content>
            <span v-if="isLocked(column.key)">{{ $t('commons.column-settings.column-locked') }}</span>
          </template>
        </u-tooltip>
      </div>
      <u-button type="primary" :disabled="!hasUnsavedChanges()" class="-button-like" @click="submit">
        {{ $t('commons.form.save') }}
      </u-button>
      <u-button class="reset -button-like" @click="reset">
        {{ $t('commons.form.reset-defaults') }}
      </u-button>
    </div>
  </u-popper>
</template>

<script setup lang="ts">
  import { ref, reactive, inject, type PropType } from 'vue';
  import UButton from '../basic/UButton.vue';
  import UTooltip from '../others/UTooltip.vue';
  import UPopper from '../others/UPopper.vue';
  import { isColumnVisible, hasSavedVisibility, LIST_COLUMN_VISIBILITY } from '@/libs/utils/List';

  interface Column {
    key: string;
    label: string;
  }

  const props = defineProps({
    columns: { type: Array as PropType<Column[]> },
    defaults: {
      type: Object as PropType<Record<string, string>>,
    },
  });

  const listKey = inject('listKey', '');

  const emit = defineEmits(['column-visibility-change']);

  const show = ref(false);
  const values = reactive<Record<string, boolean>>({});

  function showSettings(): void {
    if (!props.columns || !props.defaults) return;
    for (const column of props.columns) {
      const columnId = getColumnId(column.key);
      if (props.defaults[column.key] === LIST_COLUMN_VISIBILITY.ALWAYS) {
        values[column.key] = true;
      } else if (hasSavedVisibility(columnId)) {
        values[column.key] = isColumnVisible(columnId);
      } else {
        const isVisible = props.defaults[column.key] !== LIST_COLUMN_VISIBILITY.INVISIBLE;
        values[column.key] = isVisible;
      }
    }
    show.value = true;
  }

  const hasUnsavedChanges = (): boolean => {
    if (!props.columns || !props.defaults) return false;
    for (const column of props.columns) {
      const columnId = getColumnId(column.key);

      const savedVisibility = hasSavedVisibility(columnId)
        ? isColumnVisible(columnId)
        : props.defaults[column.key] !== LIST_COLUMN_VISIBILITY.INVISIBLE;
      if (values[column.key] !== savedVisibility) return true;
    }
    return false;
  };

  const getColumnId = (columnKey: string) => {
    return `${listKey}@${columnKey}`;
  };

  const submit = () => {
    for (const column of Object.keys(values)) {
      emit('column-visibility-change', getColumnId(column), values[column]);
    }
    show.value = false;
  };

  const reset = (): void => {
    if (!props.columns || !props.defaults) return;
    for (const column of props.columns) {
      if (!isLocked(column.key)) {
        values[column.key] = props.defaults[column.key] !== LIST_COLUMN_VISIBILITY.INVISIBLE;
      }
    }
  };

  const onChecked = (value: boolean, columnKey: string) => {
    if (!isLocked(columnKey)) {
      values[columnKey] = value;
    }
  };

  const isLocked = (columnKey: string): boolean => {
    return props.defaults?.[columnKey] === LIST_COLUMN_VISIBILITY.ALWAYS;
  };

  defineExpose({ showSettings });
</script>

<style lang="scss">
  .u-list-column-settings {
    max-height: 75%;
    user-select: none;

    .column-list {
      flex-grow: 1;
      padding: 14px 20px;
      height: 270px;
      overflow-y: auto;

      .column-item {
        margin-bottom: 8px;
        overflow-x: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &:last-child {
          margin-bottom: 15px;
        }
      }

      .column-checkbox {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        min-height: 24px;
        color: var(--color-text-primary, var(--color-neutral-900));

        &.-disabled {
          cursor: not-allowed;
          color: var(--color-text-disabled, var(--color-neutral-600));
        }

        &__input {
          width: 16px;
          height: 16px;
          margin: 0;
          accent-color: var(--color-primary-button-bg, var(--color-blue-700));
          cursor: inherit;

          &:focus-visible {
            outline: var(--ds-focus-ring);
            outline-offset: var(--ds-focus-offset);
          }
        }

        &__label {
          font-size: var(--paragraph-02);
        }
      }
    }

    & > .u-button {
      margin: 24px 20px 0px 20px;
      width: 75%;

      &.reset {
        margin-top: 4px;
        margin-bottom: 12px;
        box-shadow: none;
        background-color: transparent;
        text-decoration: underline;
        color: var(--color-text-secondary, var(--color-neutral-700));
        font-weight: 500;

        &:hover {
          box-shadow: none;
        }

        & > div {
          font-size: var(--caption);
        }
      }
    }
  }

  .u-tooltip.el-tooltip__popper.column-settings-info {
    padding: 10px;
  }
</style>
