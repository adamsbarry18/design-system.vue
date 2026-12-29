<template>
  <ol class="u-timeline" :aria-label="ariaLabel">
    <li v-for="(item, index) in items" :key="item.id ?? `${item.title}-${index}`" class="u-timeline__item">
      <div class="u-timeline__rail" aria-hidden="true">
        <span class="u-timeline__dot" :class="`-${item.status || 'default'}`" />
        <span v-if="index < items.length - 1" class="u-timeline__line" />
      </div>

      <div class="u-timeline__content">
        <div class="u-timeline__header">
          <slot name="title" :item="item" :index="index">
            <span class="u-timeline__title">{{ item.title }}</span>
          </slot>
          <time v-if="item.timestamp" class="u-timeline__time">
            {{ item.timestamp }}
          </time>
        </div>
        <p v-if="item.description" class="u-timeline__description">
          {{ item.description }}
        </p>
        <slot name="item" :item="item" :index="index" />
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
  export type UTimelineStatus = 'default' | 'active' | 'success' | 'warning' | 'error';

  export interface UTimelineItem {
    id?: string | number;
    title: string;
    timestamp?: string;
    description?: string;
    status?: UTimelineStatus;
  }

  export interface UTimelineProps {
    items: UTimelineItem[];
    ariaLabel?: string;
  }

  withDefaults(defineProps<UTimelineProps>(), {
    ariaLabel: 'Timeline',
  });
</script>

<style lang="scss" scoped>
  .u-timeline {
    margin: 0;
    padding: 0;
    list-style: none;

    &__item {
      display: flex;
      gap: 14px;
    }

    &__rail {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
      width: 14px;
      padding-top: 4px;
    }

    &__dot {
      width: 12px;
      height: 12px;
      border-radius: 9999px;
      background-color: var(--color-neutral-500, #999999);
      flex-shrink: 0;

      &.-active {
        background-color: var(--color-status-active, #0369a1);
      }

      &.-success {
        background-color: var(--color-status-success, #047857);
      }

      &.-warning {
        background-color: var(--color-status-warning, #9c4221);
      }

      &.-error {
        background-color: var(--color-status-error, #e03131);
      }
    }

    &__line {
      flex: 1 1 auto;
      width: 2px;
      min-height: 24px;
      margin: 4px 0;
      background-color: var(--color-neutral-200, #e6e6e6);
    }

    &__content {
      flex: 1 1 auto;
      padding-bottom: 20px;
    }

    &__header {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    &__title {
      font-size: var(--paragraph-03, 14px);
      font-weight: 600;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__time {
      font-size: var(--caption, 12px);
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__description {
      margin: 4px 0 0;
      font-size: var(--paragraph-03, 14px);
      line-height: 1.5;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
