<template>
  <span
    class="u-avatar"
    :class="[`-${size}`, `-${shape}`, { '-clickable': clickable }]"
    :role="showImage ? undefined : 'img'"
    :aria-label="showImage ? undefined : computedAriaLabel"
    :tabindex="clickable ? 0 : undefined"
    @click="handleClick"
    @keydown.enter.prevent="handleClick"
    @keydown.space.prevent="handleClick"
  >
    <img v-if="showImage" :src="src" :alt="computedAriaLabel" class="u-avatar__img" @error="onImageError" />
    <span v-else-if="initials" class="u-avatar__initials" aria-hidden="true">
      {{ initials }}
    </span>
    <span v-else class="u-avatar__fallback" aria-hidden="true">
      <slot name="fallback">
        <svg viewBox="0 0 24 24" width="60%" height="60%" fill="currentColor" aria-hidden="true">
          <path
            d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z"
          />
        </svg>
      </slot>
    </span>
    <span
      v-if="status"
      class="u-avatar__status"
      :class="`-${status}`"
      :aria-label="statusLabel || status"
      role="status"
    />
  </span>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  export type UAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  export type UAvatarShape = 'circle' | 'square';
  export type UAvatarStatus = 'online' | 'offline' | 'busy' | 'away';

  export interface UAvatarProps {
    src?: string;
    alt?: string;
    name?: string;
    size?: UAvatarSize;
    shape?: UAvatarShape;
    status?: UAvatarStatus;
    statusLabel?: string;
    clickable?: boolean;
  }

  const props = withDefaults(defineProps<UAvatarProps>(), {
    src: undefined,
    alt: undefined,
    name: undefined,
    size: 'md',
    shape: 'circle',
    status: undefined,
    statusLabel: undefined,
    clickable: false,
  });

  const emit = defineEmits<{
    (e: 'click', event: MouseEvent | KeyboardEvent): void;
    (e: 'error', event: Event): void;
  }>();

  const hasImageError = ref(false);

  watch(
    () => props.src,
    () => {
      hasImageError.value = false;
    }
  );

  const showImage = computed(() => Boolean(props.src) && !hasImageError.value);

  const initials = computed(() => {
    const source = (props.name || '').trim();
    if (!source) return '';
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  const computedAriaLabel = computed(() => props.alt || props.name || 'User avatar');

  function onImageError(event: Event) {
    hasImageError.value = true;
    emit('error', event);
  }

  function handleClick(event: MouseEvent | KeyboardEvent) {
    if (!props.clickable) return;
    emit('click', event);
  }
</script>

<style lang="scss" scoped>
  .u-avatar {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background-color: var(--color-primary-button-bg, var(--color-blue-700));
    color: var(--color-text-on-primary, #ffffff);
    font-weight: 600;
    user-select: none;
    overflow: visible;

    &.-circle {
      border-radius: 9999px;

      .u-avatar__img {
        border-radius: 9999px;
      }
    }

    &.-square {
      border-radius: 6px;

      .u-avatar__img {
        border-radius: 6px;
      }
    }

    &.-xs {
      width: 24px;
      height: 24px;
      font-size: 10px;
    }

    &.-sm {
      width: 32px;
      height: 32px;
      font-size: 12px;
    }

    &.-md {
      width: 40px;
      height: 40px;
      font-size: 14px;
    }

    &.-lg {
      width: 52px;
      height: 52px;
      font-size: 18px;
    }

    &.-xl {
      width: 68px;
      height: 68px;
      font-size: 22px;
    }

    &.-clickable {
      cursor: pointer;

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    &__initials {
      line-height: 1;
      letter-spacing: 0.02em;
    }

    &__fallback {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    &__status {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 26%;
      height: 26%;
      min-width: 8px;
      min-height: 8px;
      border-radius: 9999px;
      border: 2px solid var(--color-background-white, #ffffff);

      &.-online {
        background-color: var(--color-status-success, #047857);
      }

      &.-offline {
        background-color: var(--color-neutral-500, #999999);
      }

      &.-busy {
        background-color: var(--color-status-error, #e03131);
      }

      &.-away {
        background-color: var(--color-status-warning, #9c4221);
      }
    }
  }
</style>
