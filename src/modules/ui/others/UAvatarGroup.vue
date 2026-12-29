<template>
  <div class="u-avatar-group" :class="`-${size}`" role="group" :aria-label="ariaLabel">
    <u-avatar
      v-for="(item, index) in visibleItems"
      :key="item.id ?? `${item.name ?? item.alt ?? 'avatar'}-${index}`"
      :src="item.src"
      :name="item.name"
      :alt="item.alt"
      :size="size"
      :shape="shape"
      :status="item.status"
      :status-label="item.statusLabel"
      class="u-avatar-group__item"
    />
    <span
      v-if="overflowCount > 0"
      class="u-avatar-group__overflow"
      :class="[`-${size}`, `-${shape}`]"
      :aria-label="`${overflowCount} more`"
    >
      +{{ overflowCount }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import UAvatar, { type UAvatarShape, type UAvatarSize, type UAvatarStatus } from './UAvatar.vue';

  export interface UAvatarGroupItem {
    id?: string | number;
    src?: string;
    name?: string;
    alt?: string;
    status?: UAvatarStatus;
    statusLabel?: string;
  }

  export interface UAvatarGroupProps {
    items: UAvatarGroupItem[];
    max?: number;
    size?: UAvatarSize;
    shape?: UAvatarShape;
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<UAvatarGroupProps>(), {
    max: 4,
    size: 'md',
    shape: 'circle',
    ariaLabel: 'Members',
  });

  const visibleItems = computed(() => props.items.slice(0, Math.max(1, props.max)));
  const overflowCount = computed(() => Math.max(0, props.items.length - visibleItems.value.length));
</script>

<style lang="scss" scoped>
  .u-avatar-group {
    display: inline-flex;
    align-items: center;

    &__item,
    &__overflow {
      box-sizing: border-box;
      border: 2px solid var(--color-background-white, #ffffff);
      margin-left: -10px;

      &:first-child {
        margin-left: 0;
      }
    }

    &.-xs {
      .u-avatar-group__item,
      .u-avatar-group__overflow {
        margin-left: -6px;
        &:first-child {
          margin-left: 0;
        }
      }
    }

    &.-sm {
      .u-avatar-group__item,
      .u-avatar-group__overflow {
        margin-left: -8px;
        &:first-child {
          margin-left: 0;
        }
      }
    }

    &__overflow {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background-color: var(--color-background-light, var(--color-neutral-100));
      color: var(--color-text-primary, var(--color-neutral-900));
      font-weight: 600;
      user-select: none;

      &.-circle {
        border-radius: 9999px;
      }

      &.-square {
        border-radius: 6px;
      }

      &.-xs {
        width: 24px;
        height: 24px;
        font-size: 10px;
      }

      &.-sm {
        width: 32px;
        height: 32px;
        font-size: 11px;
      }

      &.-md {
        width: 40px;
        height: 40px;
        font-size: 13px;
      }

      &.-lg {
        width: 52px;
        height: 52px;
        font-size: 15px;
      }

      &.-xl {
        width: 68px;
        height: 68px;
        font-size: 18px;
      }
    }
  }
</style>
