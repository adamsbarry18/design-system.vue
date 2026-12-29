<template>
  <svg
    v-if="props.icon && iconComponent"
    class="icon"
    :width="iconWidth"
    :height="iconHeight"
    :viewBox="viewbox"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
    :aria-labelledby="title ? titleId : undefined"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title v-if="title" :id="titleId">{{ title }}</title>
    <g :class="{ '-rich': rich }" :fill="color">
      <component :is="iconComponent" />
    </g>
  </svg>
</template>

<script setup lang="ts">
  import { computed, useId, type Component, type PropType } from 'vue';
  import { resolveIcon } from './registry';

  const props = defineProps({
    /**
     * Accepts either a Vue icon component (recommended, tree-shakeable)
     * or a string name registered via `registerIcon` / `registerIcons`.
     */
    icon: {
      type: [String, Object, Function] as PropType<string | Component>,
      required: true,
    },
    rich: {
      type: Boolean,
      default: false,
    },
    size: {
      type: [Number, String],
      default: 30,
    },
    width: {
      type: [Number, String],
      default: null,
    },
    height: {
      type: [Number, String],
      default: null,
    },
    color: {
      type: String,
      default: 'var(--color-neutral-800)',
    },
    richColor: {
      type: String,
      default: 'var(--color-primary-500)',
    },
    title: {
      type: String,
      default: null,
    },
    viewbox: {
      type: String,
      default: '0 0 32 32',
    },
  });

  const titleId = useId();

  const iconComponent = computed<Component | undefined>(() => {
    if (!props.icon) return undefined;
    if (typeof props.icon === 'string') {
      return resolveIcon(props.icon);
    }
    return props.icon;
  });

  const iconWidth = computed(() => props.width || props.size);
  const iconHeight = computed(() => props.height || props.size);
</script>

<style lang="scss">
  svg.icon {
    vertical-align: middle;
    & > g {
      &.-rich .rich {
        fill: v-bind(richColor);
      }
    }
  }
</style>
