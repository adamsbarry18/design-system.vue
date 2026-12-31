<template>
  <span
    ref="referenceRef"
    class="u-tooltip-wrapper"
    v-bind="$attrs"
    :aria-describedby="visible ? tooltipId : undefined"
    @mouseenter="scheduleOpen"
    @mouseleave="close"
    @focusin="openNow"
    @focusout="close"
    @keydown.esc="close"
  >
    <slot />
  </span>

  <teleport to="body">
    <div
      v-if="visible"
      :id="tooltipId"
      ref="floatingRef"
      role="tooltip"
      class="u-tooltip"
      :class="tooltipClass"
      :data-placement="actualPlacement"
      :style="floatingStyle"
    >
      <div class="tooltip-content">
        <slot name="content" />
      </div>
    </div>
  </teleport>
</template>

<script lang="ts">
  import type { Placement } from '@/lib/types';

  const VALID_PLACEMENTS: Placement[] = [
    'top',
    'top-start',
    'top-end',
    'bottom',
    'bottom-start',
    'bottom-end',
    'left',
    'left-start',
    'left-end',
    'right',
    'right-start',
    'right-end',
  ];
</script>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId } from 'vue';
  import { useFloating } from '@/lib/floating';

  defineOptions({ inheritAttrs: false });

  const props = defineProps({
    placement: {
      type: String as () => Placement,
      default: 'right',
      validator: (value: Placement) => VALID_PLACEMENTS.includes(value),
    },
    tooltipClass: {
      type: String,
      default: '',
    },
    openDelay: {
      type: Number,
      default: 50,
    },
  });

  const tooltipId = useId();
  const referenceRef = ref<HTMLElement | null>(null);
  const floatingRef = ref<HTMLElement | null>(null);
  const visible = ref(false);
  let openTimer: ReturnType<typeof setTimeout> | null = null;

  const placementRef = computed<Placement>(() =>
    VALID_PLACEMENTS.includes(props.placement) ? props.placement : 'right'
  );

  const { floatingStyle, actualPlacement } = useFloating({
    referenceRef,
    floatingRef,
    placement: placementRef,
    open: visible,
    offset: 8,
  });

  const clearTimer = () => {
    if (openTimer !== null) {
      clearTimeout(openTimer);
      openTimer = null;
    }
  };

  const scheduleOpen = () => {
    clearTimer();
    if (props.openDelay <= 0) {
      visible.value = true;
      return;
    }
    openTimer = setTimeout(() => {
      visible.value = true;
      openTimer = null;
    }, props.openDelay);
  };

  const openNow = () => {
    clearTimer();
    visible.value = true;
  };

  const close = () => {
    clearTimer();
    visible.value = false;
  };

  onBeforeUnmount(clearTimer);
</script>

<style lang="scss">
  .u-tooltip-wrapper {
    display: inline-block;
  }

  .u-tooltip {
    z-index: 3000;
    max-width: min(90vw, 360px);
    padding: 8px 12px;
    border: 1px solid var(--color-neutral-200, #e6e6e6);
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-l);
    pointer-events: none;
  }

  .tooltip-content {
    display: flex;
    flex-direction: column;
    justify-items: center;
    word-wrap: break-word;

    p,
    i,
    a,
    span,
    b,
    strong,
    div,
    ul,
    li {
      font-size: var(--paragraph-03);
    }

    ul {
      margin: 0;
      padding: 8px;
      max-height: 300px;
      overflow: auto;
      list-style: disc;

      &::-webkit-scrollbar {
        width: 5px;
      }

      li {
        padding: 4px 0;
        margin-left: 1em;

        span.align-numbers {
          float: right;
          padding-left: 15px;
          font-weight: 500;
        }
      }
    }
  }
</style>
