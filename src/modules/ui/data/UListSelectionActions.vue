<template>
  <div class="u-list-selection-actions">
    <button
      type="button"
      role="checkbox"
      :aria-checked="
        checkboxState === '-full' ? 'true' : checkboxState === '-partial' ? 'mixed' : 'false'
      "
      :aria-label="
        checkboxState === '-full' ? $t('commons.form.cancel') : $t('commons.element-count-all', data.length)
      "
      class="select-checkbox"
      :class="checkboxState"
      @click="onCheckBoxClick"
    />
    <div class="actions-wrapper" role="toolbar">
      <u-tooltip
        v-for="(action, index) in availableActions"
        :key="action.label"
        class="list-action -button-like"
        :class="{
          '-before-separator': !action.separator && availableActions[index + 1]?.separator,
          '-after-separator':
            action.separator && availableActions[index - 1] && !availableActions[index - 1].separator,
        }"
        placement="top"
      >
        <button
          type="button"
          class="list-action-btn"
          :aria-label="action.label"
          @click="handleActionClick(action, $event)"
        >
          <icon-base :icon="action.icon" :size="28" color="var(--color-neutral-800)" />
        </button>
        <template #content>
          {{ action.label }}
        </template>
      </u-tooltip>
    </div>
    <div class="element-count" aria-live="polite">
      <span v-if="selection.length === data.length">
        {{ $t('commons.element-count-all-selected', selection.length) }}
      </span>
      <span v-else>{{ $t('commons.element-count', selection.length) }}</span>
    </div>
    <button
      v-if="
        displaySelectAllButton &&
        selection.length === paginatedData.length &&
        paginatedData.length !== data.length
      "
      type="button"
      class="select-all -button-like"
      @click="onSelectAllAcrossPages"
    >
      <b>{{ $t('commons.element-count-all', data.length) }}</b>
    </button>
    <button type="button" class="cancel-button -button-like" @click="onCancel">
      {{ $t('commons.form.cancel') }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, type Component } from 'vue';
  import UTooltip from '../others/UTooltip.vue';
  import IconBase from '../icons/IconBase.vue';

  // Types
  export interface ListSelectionAction<T = unknown> {
    id: string;
    label: string;
    icon: string | Component;
    separator?: boolean;
    multiTarget?: boolean;
    filterFunc?: (item: T) => boolean;
    onClick: (selection: T | T[], event: MouseEvent) => void;
  }

  export interface UListSelectionActionsProps<T = unknown> {
    selection?: T[];
    data?: T[];
    paginatedData?: T[];
    listActions?: ListSelectionAction<T>[];
    showSelectAllAcrossPages?: boolean;
  }

  // Props
  const props = withDefaults(defineProps<UListSelectionActionsProps>(), {
    selection: () => [],
    data: () => [],
    paginatedData: () => [],
    listActions: () => [],
    showSelectAllAcrossPages: false,
  });

  // Événements
  const emit = defineEmits<{
    (e: 'clear-all'): void;
    (e: 'check-all'): void;
    (e: 'select-all-across-pages'): void;
  }>();

  // État réactif
  const displaySelectAllButton = ref(props.showSelectAllAcrossPages);

  // Propriétés calculées
  const checkboxState = computed(() => {
    if (!props.selection?.length) return '-empty';
    if (props.selection?.length === props.data?.length) return '-full';
    return props.selection?.length === props.paginatedData?.length ? '-full' : '-partial';
  });

  const availableActions = computed(() => {
    return props.listActions.filter((action) => {
      if (!props.selection?.length) return false;
      const filterFunc = action.filterFunc;
      if (!filterFunc) return true;
      return props.selection.every((item) => filterFunc(item));
    });
  });

  // Méthodes
  function onCheckBoxClick() {
    if (checkboxState.value === '-full') {
      emit('clear-all');
    } else {
      emit('check-all');
    }
  }

  const handleActionClick = (action: ListSelectionAction, event: MouseEvent) => {
    if (!props.selection?.length) return;

    const adjustedEvent = event;
    if (props.selection.length === 1) {
      action.onClick(props.selection[0], adjustedEvent);
    } else {
      action.onClick(props.selection, adjustedEvent);
    }
  };

  function onSelectAllAcrossPages() {
    displaySelectAllButton.value = false;
    emit('select-all-across-pages');
  }

  function onCancel() {
    emit('clear-all');
  }
</script>

<style lang="scss">
  .u-list-selection-actions {
    display: flex;
    position: absolute;
    flex-direction: row;
    align-items: center;
    z-index: 5;
    background-color: var(--color-primary-100);
    padding: 0 20px 0 20px;
    width: 100%;
    height: 53px;
    .select-checkbox {
      position: relative;
      margin-right: 25px;
      border: 0;
      border-radius: 2px;
      background-color: var(--color-primary-button-bg, var(--color-primary-700));
      cursor: pointer;
      padding: 0;
      min-width: 24px;
      min-height: 24px;
      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
      &::before {
        position: absolute;
        bottom: -20px;
        left: 50%;
        transform: translate(-50%, 0);
        border-right: 10px solid transparent;
        border-bottom: 10px solid var(--color-white);
        border-left: 10px solid transparent;
        width: 0;
        height: 0;
        content: '';
      }
      &::after {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: var(--color-white);
        content: '~';
      }

      &.-full {
        &::after {
          box-sizing: content-box;
          position: absolute;
          top: 2px;
          left: 5px;
          transform: rotate(45deg);
          border-right: solid 1px var(--color-white);
          border-bottom: solid 1px var(--color-white);
          width: 3px;
          height: 7px;
          content: '';
        }
      }
    }

    .actions-wrapper {
      display: flex;
      flex-grow: 1;
      justify-content: flex-start;
      text-align: right;

      .list-action {
        position: relative;
        margin: 2px;
        border-radius: 50%;
        padding: 5px;
        width: 38px;
        height: 38px;
        &.-before-separator {
          margin-right: 12px;
          &::after {
            position: absolute;
            top: 6px;
            right: 12px;
            border-right: 1px solid var(--color-neutral-500);
            height: 25px;
            content: '';
          }
        }

        &.-after-separator {
          margin-left: 11px;
        }

        &:hover {
          background-color: var(--color-neutral-100);
        }
      }
    }
    .list-action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 0;
      background: transparent;
      cursor: pointer;
      padding: 0;
      width: 100%;
      height: 100%;
      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
        border-radius: 50%;
      }
    }
    .element-count {
      padding-right: 15px;
    }
    .select-all {
      border: 0;
      border-left: 1px solid var(--color-neutral-700);
      background: transparent;
      padding: 4px 15px;
      min-height: 24px;
      color: inherit;
      font: inherit;
      &:hover {
        text-decoration: underline;
      }
      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }
    .cancel-button {
      border: 0;
      border-left: 1px solid var(--color-neutral-700);
      background: transparent;
      padding: 4px 0 4px 15px;
      min-height: 24px;
      color: inherit;
      font: inherit;
      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }
  }
</style>
