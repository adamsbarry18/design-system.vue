<template>
  <div v-show="isActive" :id="panelId" role="tabpanel" :aria-labelledby="tabId" class="u-tab-pane">
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, onMounted, watch, type Component, type PropType } from 'vue';
  import { TABS_CONTEXT_KEY } from './UTabs.vue';

  type TabIndex = string | number;

  const props = defineProps({
    index: {
      type: [String, Number] as PropType<TabIndex>,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    icon: {
      type: [String, Object, Function] as PropType<string | Component | null>,
      default: null,
    },
    error: {
      type: Boolean,
      default: false,
    },
    closable: {
      type: Boolean,
      default: false,
    },
    iconColor: {
      type: String,
      default: undefined,
    },
  });

  const tabsContext = inject(TABS_CONTEXT_KEY, null);
  const name = computed(() => String(props.index));
  const isActive = computed(() => (tabsContext ? tabsContext.activeName.value === name.value : true));
  const tabId = computed(() => (tabsContext ? `tab-${tabsContext.groupId}-${name.value}` : undefined));
  const panelId = computed(() => (tabsContext ? `panel-${tabsContext.groupId}-${name.value}` : undefined));

  const syncRegistration = () => {
    tabsContext?.registerTab({
      name: name.value,
      label: props.label,
      disabled: props.disabled,
      icon: props.icon,
      iconColor: props.iconColor,
      error: props.error,
      closable: props.closable,
    });
  };

  onMounted(syncRegistration);
  watch(
    () => [
      props.index,
      props.label,
      props.disabled,
      props.icon,
      props.iconColor,
      props.error,
      props.closable,
    ],
    syncRegistration
  );
  onBeforeUnmount(() => {
    tabsContext?.unregisterTab(name.value);
  });
</script>

<style scoped>
  .u-tab-pane {
    color: var(--color-text-primary, var(--color-neutral-900));
  }
</style>
