<template>
  <u-radio
    v-if="config.singleValue"
    v-model="radioValue"
    class="u-filter-item-enum"
    direction="column"
    :options="config.options"
    @change="handleChange"
  />
  <u-checkbox-group
    v-else
    v-model="checkboxValue"
    :options="config.options"
    class="u-filter-item-enum"
    direction="column"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  import UCheckboxGroup from '@/modules/ui/forms/UCheckboxGroup.vue';
  import URadio, { type URadioValue } from '@/modules/ui/forms/URadio.vue';
  import { dsT } from '@/lib/i18n';

  const props = defineProps({
    modelValue: {
      type: Array,
    },
    config: {
      type: Object,
      required: true,
    },
  });

  const emit = defineEmits(['update:value', 'change']);

  interface FilterEnumOption {
    value: unknown;
    label: string;
  }

  const radioValue = ref<URadioValue | undefined>(undefined);
  const checkboxValue = ref<unknown[]>([]);

  watch(
    () => props.modelValue,
    (newValue) => {
      const options = props.config.options as FilterEnumOption[];
      const allowedValues = options.map((o) => o.value);
      const filteredValue = newValue?.filter((v) => allowedValues.includes(v)) || [];
      if (props.config.singleValue) {
        radioValue.value = filteredValue.length > 0 ? (filteredValue[0] as URadioValue) : undefined;
      } else {
        checkboxValue.value = filteredValue;
      }
    },
    { immediate: true }
  );

  const handleChange = () => {
    const nextValue = props.config.singleValue ? radioValue.value : checkboxValue.value;
    emit('update:value', nextValue);
    emit('change', nextValue);
  };

  const getFormattedValue = (value: unknown[], config: typeof props.config) => {
    if (!value || value.length === 0) {
      return dsT('commons.filter-no-value');
    }
    const opt = (config.options as FilterEnumOption[]).find((option) => option.value === value[0]);
    const optLabel = opt ? opt.label : dsT('commons.filter-invalid-value');
    if (value.length === 1) {
      return optLabel;
    }
    return `${optLabel} (+${value.length - 1})`;
  };

  defineExpose({
    getFormattedValue,
  });
</script>

<style lang="scss">
  .u-filter-item-enum {
    padding: 5px 0;
    .option-button {
      &:hover {
        background-color: var(--color-neutral-100);
      }
    }
  }
</style>
