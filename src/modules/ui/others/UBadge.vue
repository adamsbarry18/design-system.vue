<template>
  <div :class="['u-badge', { 'is-hidden': hidden }]">
    <span class="u-badge__wrapper">
      <div class="icon-container">
        <icon-base :icon="icon" :size="size" :color="color" />
      </div>
      <span v-if="count !== 0" class="u-badge__count" :aria-label="String(count)">
        {{ displayCount }}
      </span>
    </span>
    <span v-if="$slots.default" class="icon-label">
      <slot />
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed, type Component, type PropType } from 'vue';
  import IconBase from '../icons/IconBase.vue';

  const props = defineProps({
    icon: {
      type: [String, Object, Function] as PropType<string | Component>,
      required: true,
    },
    size: {
      type: Number,
      default: 24,
    },
    count: {
      type: Number,
      required: true,
    },
    max: {
      type: Number,
      default: 99,
    },
    color: {
      type: String,
      default: 'var(--color-neutral-500)',
    },
    hidden: {
      type: Boolean,
      default: false,
    },
  });

  const displayCount = computed(() => (props.count > props.max ? `${props.max}+` : String(props.count)));
</script>

<style lang="scss">
  .u-badge {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    color: var(--color-text-secondary, var(--color-neutral-700));
    transition:
      color 0.2s ease-in-out,
      background-color 0.2s ease-in-out;
    padding: 4px 8px;
    border-radius: 4px;

    &:hover {
      color: var(--color-primary-700, #0369a1);
      background-color: var(--color-primary-50, #f0f9ff);
    }

    &__wrapper {
      position: relative;
      display: inline-flex;
    }

    &__count {
      position: absolute;
      top: 0;
      right: 0;
      transform: translate(50%, -50%);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 9999px;
      border: 1px solid var(--color-background-white, #ffffff);
      background-color: var(--color-status-error, #e03131);
      color: var(--color-text-on-error, #ffffff);
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
    }

    .icon-container {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-label {
      margin-left: 8px;
      font-size: var(--paragraph-03, 14px);
    }

    &.is-hidden {
      display: none;
    }
  }
</style>
