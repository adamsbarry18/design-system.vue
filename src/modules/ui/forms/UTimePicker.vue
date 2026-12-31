<template>
  <select
    v-model="input"
    class="u-time-picker"
    :disabled="disabled"
    :aria-label="placeholder || 'Time'"
    @change="onChange"
  >
    <option v-if="clearable" value="">{{ placeholder || '—' }}</option>
    <option v-for="slot in timeSlots" :key="slot" :value="slot">
      {{ slot }}
    </option>
  </select>
</template>

<script lang="ts" setup>
  import { ref, watch, computed, onMounted } from 'vue';

  interface TimePickerOptions {
    start?: string;
    end?: string;
    step?: string;
  }

  function toMinutes(time: string): number {
    const [hours = 0, minutes = 0] = time.split(':').map((part) => parseInt(part, 10));
    return (Number.isNaN(hours) ? 0 : hours) * 60 + (Number.isNaN(minutes) ? 0 : minutes);
  }

  function formatMinutes(total: number): string {
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  const props = defineProps({
    placeholder: {
      type: String,
      default: '',
    },
    modelValue: {
      type: String,
      default: '00:00',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: true,
    },
    pickerOptions: {
      type: Object as () => TimePickerOptions,
      default: () => ({
        start: '00:00',
        end: '23:45',
        step: '00:15',
      }),
    },
  });

  const emit = defineEmits(['update:modelValue', 'change']);
  const input = ref(props.modelValue);

  const timeSlots = computed<string[]>(() => {
    const start = toMinutes(props.pickerOptions.start || '00:00');
    const end = toMinutes(props.pickerOptions.end || '23:45');
    const step = Math.max(1, toMinutes(props.pickerOptions.step || '00:15'));
    const slots: string[] = [];
    for (let current = start; current <= end; current += step) {
      slots.push(formatMinutes(current));
    }
    if (input.value && !slots.includes(input.value)) {
      slots.unshift(input.value);
    }
    return slots;
  });

  watch(
    () => props.modelValue,
    (newValue) => {
      input.value = newValue;
    },
    { immediate: true }
  );

  onMounted(() => {
    if (!props.modelValue) {
      input.value = '00:00';
      emit('update:modelValue', input.value);
    }
  });

  const onChange = () => {
    emit('update:modelValue', input.value);
    emit('change', input.value);
  };
</script>

<style lang="scss">
  .u-time-picker {
    min-width: 110px;
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--color-input-border, var(--color-neutral-400));
    border-radius: 4px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    font-family: inherit;
    font-size: var(--paragraph-03);
    cursor: pointer;

    &:hover:not(:disabled) {
      border-color: var(--color-input-border-hover, var(--color-neutral-500));
    }

    &:focus-visible {
      outline: var(--ds-focus-ring);
      outline-offset: var(--ds-focus-offset);
    }

    &:disabled {
      cursor: not-allowed;
      background-color: var(--color-input-disabled-background);
      color: var(--color-input-disabled-content);
    }
  }
</style>
