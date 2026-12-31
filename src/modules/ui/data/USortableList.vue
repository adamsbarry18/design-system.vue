<template>
  <div v-if="input.length > 0" class="u-sortable-list-wrapper">
    <table class="u-sortable-list" :class="{ '-disabled': disabled }">
      <thead v-if="$slots.header">
        <tr class="u-sortable-list-header">
          <slot name="header" />
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, index) in input"
          :key="item.id"
          class="u-sortable-list-item"
          :class="{
            '--ghost': draggingIndex === index,
            'is-drag-over-above': dragOverIndex === index && dragOverPosition === 'above',
            'is-drag-over-below': dragOverIndex === index && dragOverPosition === 'below',
          }"
          :draggable="!disabled && armedDragIndex === index"
          @dragstart="onDragStart(index, $event)"
          @dragover.prevent="onDragOver(index, $event)"
          @dragleave="onDragLeave(index)"
          @drop.prevent="onDrop(index)"
          @dragend="resetDragState"
        >
          <td class="u-sortable-list-handle">
            <button
              :ref="(el) => setHandleRef(index, el)"
              type="button"
              class="u-sortable-list-handle__btn"
              :disabled="disabled"
              :aria-label="`Reorder item ${index + 1} of ${input.length}. Use ArrowUp or ArrowDown to move.`"
              @pointerdown="armDrag(index)"
              @pointerup="disarmDrag"
              @pointercancel="disarmDrag"
              @keydown="onHandleKeydown(index, $event)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="9" cy="6" r="1.75" />
                <circle cx="15" cy="6" r="1.75" />
                <circle cx="9" cy="12" r="1.75" />
                <circle cx="15" cy="12" r="1.75" />
                <circle cx="9" cy="18" r="1.75" />
                <circle cx="15" cy="18" r="1.75" />
              </svg>
            </button>
          </td>
          <slot :item="item" />
        </tr>
      </tbody>
    </table>
    <span class="u-sortable-list__sr-only" role="status" aria-live="polite">
      {{ liveAnnouncement }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { nextTick, ref, watch, type ComponentPublicInstance, type PropType } from 'vue';

  interface SortableItem {
    id: string | number;
    [key: string]: unknown;
  }

  const props = defineProps({
    modelValue: {
      type: Array as PropType<SortableItem[]>,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: SortableItem[]): void;
    (e: 'input', value: SortableItem[]): void;
    (e: 'change', value: SortableItem[]): void;
  }>();

  const input = ref<SortableItem[]>([]);
  const armedDragIndex = ref<number | null>(null);
  const draggingIndex = ref<number | null>(null);
  const dragOverIndex = ref<number | null>(null);
  const dragOverPosition = ref<'above' | 'below'>('below');
  const liveAnnouncement = ref('');
  const handleRefs = new Map<number, HTMLButtonElement>();

  watch(
    () => props.modelValue,
    (newValue) => {
      input.value = Array.isArray(newValue) ? [...newValue] : [];
    },
    { immediate: true }
  );

  function setHandleRef(index: number, el: Element | ComponentPublicInstance | null) {
    if (el instanceof HTMLButtonElement) {
      handleRefs.set(index, el);
    } else {
      handleRefs.delete(index);
    }
  }

  function armDrag(index: number) {
    if (props.disabled) return;
    armedDragIndex.value = index;
  }

  function disarmDrag() {
    if (draggingIndex.value === null) {
      armedDragIndex.value = null;
    }
  }

  function resetDragState() {
    armedDragIndex.value = null;
    draggingIndex.value = null;
    dragOverIndex.value = null;
  }

  function onDragStart(index: number, event: DragEvent) {
    if (props.disabled) {
      event.preventDefault();
      return;
    }
    draggingIndex.value = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  function onDragOver(index: number, event: DragEvent) {
    if (props.disabled || draggingIndex.value === null || draggingIndex.value === index) {
      return;
    }
    const target = event.currentTarget as HTMLElement | null;
    if (target) {
      const rect = target.getBoundingClientRect();
      dragOverPosition.value = event.clientY < rect.top + rect.height / 2 ? 'above' : 'below';
    }
    dragOverIndex.value = index;
  }

  function onDragLeave(index: number) {
    if (dragOverIndex.value === index) {
      dragOverIndex.value = null;
    }
  }

  function moveItem(fromIndex: number, toIndex: number) {
    if (
      props.disabled ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= input.value.length ||
      toIndex >= input.value.length
    ) {
      return;
    }
    const next = [...input.value];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    input.value = next;
    liveAnnouncement.value = `Item moved from position ${fromIndex + 1} to ${toIndex + 1}.`;
    emit('update:modelValue', [...next]);
    emit('input', [...next]);
    emit('change', [...next]);
  }

  function onDrop(targetIndex: number) {
    const fromIndex = draggingIndex.value;
    if (fromIndex === null || props.disabled) {
      resetDragState();
      return;
    }
    let toIndex = targetIndex;
    if (dragOverPosition.value === 'above' && fromIndex < targetIndex) {
      toIndex = targetIndex - 1;
    } else if (dragOverPosition.value === 'below' && fromIndex > targetIndex) {
      toIndex = targetIndex + 1;
    }
    moveItem(fromIndex, toIndex);
    resetDragState();
  }

  function onHandleKeydown(index: number, event: KeyboardEvent) {
    if (props.disabled) return;
    let targetIndex: number | null = null;
    if (event.key === 'ArrowUp' && index > 0) {
      targetIndex = index - 1;
    } else if (event.key === 'ArrowDown' && index < input.value.length - 1) {
      targetIndex = index + 1;
    } else if (event.key === 'Home' && index !== 0) {
      targetIndex = 0;
    } else if (event.key === 'End' && index !== input.value.length - 1) {
      targetIndex = input.value.length - 1;
    }
    if (targetIndex === null) return;
    event.preventDefault();
    moveItem(index, targetIndex);
    nextTick(() => {
      handleRefs.get(targetIndex as number)?.focus();
    });
  }
</script>

<style lang="scss" scoped>
  .u-sortable-list-wrapper {
    position: relative;
  }

  .u-sortable-list {
    border-collapse: collapse;

    .u-sortable-list-header {
      background-color: var(--color-neutral-100);
      border-left: 1px solid var(--color-neutral-100);
      border-right: 1px solid var(--color-neutral-100);

      th {
        height: 52px;
        text-align: center;
        text-transform: uppercase;
        font-size: var(--caption);
      }
    }

    .u-sortable-list-item {
      transition: background-color 0.15s ease;

      &.--ghost {
        opacity: 0.55;
        background-color: var(--color-input-border);
      }

      &.is-drag-over-above td {
        border-top: 2px solid var(--color-primary-500);
      }

      &.is-drag-over-below td {
        border-bottom: 2px solid var(--color-primary-500);
      }

      td {
        border: 1px solid var(--color-input-border);
        padding: 6px 20px;
      }

      .u-sortable-list-handle {
        padding: 6px 12px;
        text-align: center;
        width: 64px;
      }

      .u-sortable-list-handle__btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--color-neutral-700);
        cursor: grab;

        &:active:not(:disabled) {
          cursor: grabbing;
        }

        &:disabled {
          cursor: not-allowed;
          color: var(--color-neutral-300);
        }

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: var(--ds-focus-offset);
        }
      }
    }
  }

  .u-sortable-list__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
