<template>
  <nav class="u-breadcrumb" :aria-label="computedAriaLabel">
    <ol class="u-breadcrumb__list">
      <li
        v-for="(item, index) in items"
        :key="item.id ?? `${item.label}-${index}`"
        class="u-breadcrumb__item"
      >
        <span
          v-if="index === items.length - 1 || item.disabled"
          class="u-breadcrumb__current"
          :class="{ '-disabled': item.disabled && index !== items.length - 1 }"
          :aria-current="index === items.length - 1 ? 'page' : undefined"
        >
          <icon-base v-if="item.icon" :icon="item.icon" :size="16" color="currentColor" />
          <span>{{ item.label }}</span>
        </span>
        <a
          v-else-if="item.href"
          :href="item.href"
          class="u-breadcrumb__link"
          @click="handleSelect(item, index, $event)"
        >
          <icon-base v-if="item.icon" :icon="item.icon" :size="16" color="currentColor" />
          <span>{{ item.label }}</span>
        </a>
        <button
          v-else
          type="button"
          class="u-breadcrumb__link u-breadcrumb__button"
          @click="handleSelect(item, index, $event)"
        >
          <icon-base v-if="item.icon" :icon="item.icon" :size="16" color="currentColor" />
          <span>{{ item.label }}</span>
        </button>

        <span v-if="index < items.length - 1" class="u-breadcrumb__separator" aria-hidden="true">
          <slot name="separator">{{ separator }}</slot>
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
  import { computed, type Component } from 'vue';
  import { dsT } from '@/lib/i18n';
  import IconBase from '../icons/IconBase.vue';

  export interface UBreadcrumbItem {
    id?: string | number;
    label: string;
    href?: string;
    icon?: string | Component;
    disabled?: boolean;
  }

  export interface UBreadcrumbProps {
    items: UBreadcrumbItem[];
    separator?: string;
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<UBreadcrumbProps>(), {
    separator: '/',
    ariaLabel: undefined,
  });

  const emit = defineEmits<{
    (e: 'select', payload: { item: UBreadcrumbItem; index: number; event: MouseEvent }): void;
  }>();

  const computedAriaLabel = computed(() => props.ariaLabel || dsT('commons.breadcrumb.label'));

  function handleSelect(item: UBreadcrumbItem, index: number, event: MouseEvent) {
    emit('select', { item, index, event });
  }
</script>

<style lang="scss" scoped>
  .u-breadcrumb {
    &__list {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    &__item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--paragraph-03, 14px);
    }

    &__link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 24px;
      border-radius: 3px;
      color: var(--color-text-link, var(--color-blue-700));
      text-decoration: none;
      transition: color 0.15s ease-in-out;

      &:hover {
        color: var(--color-text-link-hover, var(--color-blue-800));
        text-decoration: underline;
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__button {
      border: 0;
      background: transparent;
      padding: 0 2px;
      font: inherit;
      cursor: pointer;
    }

    &__current {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--color-text-primary, var(--color-neutral-900));
      font-weight: 600;

      &.-disabled {
        color: var(--color-text-disabled, var(--color-neutral-700));
        font-weight: 400;
      }
    }

    &__separator {
      color: var(--color-text-secondary, var(--color-neutral-700));
      user-select: none;
    }
  }
</style>
