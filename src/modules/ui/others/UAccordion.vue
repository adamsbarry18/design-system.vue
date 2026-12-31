<template>
  <div class="u-accordion">
    <slot />
  </div>
</template>

<script lang="ts">
  import type { InjectionKey, Ref } from 'vue';

  export interface AccordionContext {
    activePanel: Ref<string | undefined>;
    togglePanel: (name: string) => void;
  }

  export const ACCORDION_CONTEXT_KEY: InjectionKey<AccordionContext> = Symbol('UAccordionContext');
</script>

<script lang="ts" setup>
  import { provide, ref, watch } from 'vue';

  const props = defineProps({
    modelValue: {
      type: String,
      default: undefined,
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string | undefined): void;
    (e: 'change', value: string | undefined): void;
  }>();

  const activePanel = ref<string | undefined>(props.modelValue);

  watch(
    () => props.modelValue,
    (val) => {
      activePanel.value = val;
    }
  );

  const togglePanel = (name: string) => {
    const next = activePanel.value === name ? undefined : name;
    activePanel.value = next;
    emit('update:modelValue', next);
    emit('change', next);
  };

  provide(ACCORDION_CONTEXT_KEY, {
    activePanel,
    togglePanel,
  });
</script>

<style lang="scss">
  .u-accordion {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    height: 100%;
    overflow: hidden;
  }
</style>
