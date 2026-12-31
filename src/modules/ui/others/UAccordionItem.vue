<template>
  <div class="u-accordion-item" :class="{ 'is-active': isOpen, '-disabled': disabled }">
    <h3 class="u-accordion-item__heading">
      <button
        :id="headerId"
        type="button"
        class="u-accordion-item__header"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-controls="panelId"
        :disabled="disabled"
        @click="onToggle"
      >
        <span class="u-accordion-item__title">
          <slot name="title">{{ title }}</slot>
        </span>
        <svg
          class="u-accordion-item__arrow"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </h3>
    <div
      v-show="isOpen"
      :id="panelId"
      role="region"
      :aria-labelledby="headerId"
      class="u-accordion-item__wrap"
    >
      <div class="u-accordion-item__content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, inject, ref, useId } from 'vue';
  import { ACCORDION_CONTEXT_KEY } from './UAccordion.vue';

  interface Props {
    name: string;
    title?: string;
    disabled?: boolean;
  }

  const props = defineProps<Props>();

  const accordion = inject(ACCORDION_CONTEXT_KEY, null);
  const localOpen = ref(false);
  const headerId = useId();
  const panelId = useId();

  const isOpen = computed(() => (accordion ? accordion.activePanel.value === props.name : localOpen.value));

  const onToggle = () => {
    if (props.disabled) return;
    if (accordion) {
      accordion.togglePanel(props.name);
    } else {
      localOpen.value = !localOpen.value;
    }
  };
</script>

<style lang="scss">
  .u-accordion-item {
    display: flex;
    flex-direction: column;
    flex-shrink: 1;
    min-height: 48px;
    border-bottom: 1px solid var(--color-neutral-200, #e6e6e6);
    overflow: hidden;

    svg {
      margin-right: 4px;
    }

    &__heading {
      margin: 0;
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: 48px;
      padding: 12px 16px;
      border: 0;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      font-size: var(--paragraph-03);
      font-weight: 500;
      text-align: left;
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: var(--color-background-light, var(--color-neutral-100));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -3px;
      }

      &:disabled {
        cursor: not-allowed;
      }
    }

    &__title {
      display: inline-flex;
      align-items: center;
      flex: 1 1 auto;
      min-width: 0;
    }

    &__arrow {
      flex-shrink: 0;
      transition: transform 0.2s ease-in-out;
    }

    &.is-active {
      .u-accordion-item__arrow {
        transform: rotate(90deg);
      }
    }

    &.-disabled {
      .u-accordion-item__header {
        background: var(--color-input-disabled-background);
        color: var(--color-input-disabled-content);
      }
    }

    &__wrap {
      overflow: auto;
      scrollbar-width: thin;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-track {
        border-radius: 5px;
        background-color: transparent;
      }

      &::-webkit-scrollbar-thumb {
        border-radius: 5px;
      }
    }

    &__content {
      background: var(--color-background-light, var(--color-neutral-100));
      padding: 8px 16px;
      color: var(--color-text-primary, var(--color-neutral-900));
    }
  }
</style>
