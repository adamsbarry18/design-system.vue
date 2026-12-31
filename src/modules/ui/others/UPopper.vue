<template>
  <span
    ref="referenceRef"
    class="u-popper-trigger"
    @click="onTriggerClick"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @keydown.esc="close"
  >
    <slot name="reference">
      <span />
    </slot>
  </span>

  <teleport to="body">
    <div
      v-if="isOpen"
      ref="floatingRef"
      class="u-popper"
      :data-placement="actualPlacement"
      :style="[floatingStyle, widthStyle]"
      @mouseenter="onPopperEnter"
      @mouseleave="onMouseLeave"
      @keydown.esc="close"
    >
      <div v-if="title" class="u-popper__title">{{ title }}</div>
      <div class="popper-content">
        <slot />
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue';
  import { useFloating } from '@/lib/floating';
  import type { FloatingTrigger, Placement } from '@/lib/types';

  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    placement: {
      type: String as () => Placement,
      default: 'right',
    },
    width: {
      type: [String, Number],
      default: 'auto',
    },
    trigger: {
      type: String as () => FloatingTrigger,
      default: 'click',
    },
    visible: {
      type: Boolean,
      default: undefined,
    },
  });

  const emit = defineEmits<{
    (e: 'update:visible', value: boolean): void;
    (e: 'hide'): void;
    (e: 'show'): void;
  }>();

  const referenceRef = ref<HTMLElement | null>(null);
  const floatingRef = ref<HTMLElement | null>(null);
  const internalOpen = ref(Boolean(props.visible));
  let hoverCloseTimer: ReturnType<typeof setTimeout> | null = null;

  const isControlled = computed(() => props.visible !== undefined);
  const isOpen = computed(() => (isControlled.value ? Boolean(props.visible) : internalOpen.value));

  const placementRef = computed<Placement>(() => props.placement || 'right');
  const widthStyle = computed<CSSProperties>(() => ({
    width: typeof props.width === 'number' ? `${props.width}px` : props.width || 'auto',
  }));

  const { floatingStyle, actualPlacement } = useFloating({
    referenceRef,
    floatingRef,
    placement: placementRef,
    open: isOpen,
    offset: 8,
  });

  const setOpen = (next: boolean) => {
    if (!isControlled.value) {
      internalOpen.value = next;
    }
    emit('update:visible', next);
    if (next) {
      emit('show');
    } else {
      emit('hide');
    }
  };

  const close = () => {
    if (isOpen.value) setOpen(false);
  };

  const clearHoverTimer = () => {
    if (hoverCloseTimer !== null) {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }
  };

  const onTriggerClick = () => {
    if (props.trigger === 'click') {
      setOpen(!isOpen.value);
    }
  };

  const onMouseEnter = () => {
    if (props.trigger === 'hover') {
      clearHoverTimer();
      setOpen(true);
    }
  };

  const onPopperEnter = () => {
    if (props.trigger === 'hover') {
      clearHoverTimer();
    }
  };

  const onMouseLeave = () => {
    if (props.trigger === 'hover') {
      clearHoverTimer();
      hoverCloseTimer = setTimeout(() => {
        setOpen(false);
        hoverCloseTimer = null;
      }, 100);
    }
  };

  const onFocusIn = () => {
    if (props.trigger === 'focus') {
      setOpen(true);
    }
  };

  const onFocusOut = () => {
    if (props.trigger === 'focus') {
      setOpen(false);
    }
  };

  const onDocumentClick = (event: MouseEvent) => {
    if (!isOpen.value || props.trigger !== 'click') return;
    const target = event.target as Node;
    if (referenceRef.value?.contains(target) || floatingRef.value?.contains(target)) {
      return;
    }
    setOpen(false);
  };

  watch(
    () => props.visible,
    (val) => {
      if (val !== undefined) {
        internalOpen.value = val;
      }
    }
  );

  onMounted(() => {
    document.addEventListener('mousedown', onDocumentClick);
  });

  onBeforeUnmount(() => {
    clearHoverTimer();
    document.removeEventListener('mousedown', onDocumentClick);
  });
</script>

<style lang="scss">
  .u-popper-trigger {
    display: inline-flex;
  }

  .u-popper {
    z-index: 2500;
    display: flex;
    flex-direction: column;
    max-width: calc(100vw - 16px);
    padding: 12px;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-xl);

    &__title {
      margin-bottom: 8px;
      font-size: var(--paragraph-03, 14px);
      font-weight: 700;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    .popper-content {
      font-size: var(--paragraph-03, 14px);
      word-break: break-word;
    }
  }
</style>
