<template>
  <div class="u-multi-day-schedule-input">
    <span class="schedule-text -first">{{ $t('commons.schedule.every') }}</span>
    <u-popper v-model:visible="isDaysOpen" placement="bottom-start" :width="220" trigger="click">
      <template #reference>
        <button
          type="button"
          class="day-selector-trigger"
          :disabled="disabled"
          :aria-expanded="isDaysOpen ? 'true' : 'false'"
        >
          <span v-if="dayValue.length === 0" class="placeholder">
            {{ $t('commons.schedule.placeholder.days-of-week') }}
          </span>
          <span v-else>{{ selectedDaysLabel }}</span>
        </button>
      </template>
      <div class="day-options-list" role="group">
        <label v-for="item in dayOptions" :key="item.value" class="day-option">
          <input
            type="checkbox"
            :checked="dayValue.includes(item.value)"
            :disabled="disabled"
            @change="toggleDay(item.value)"
          />
          <span>{{ item.label }}</span>
        </label>
      </div>
    </u-popper>
    <b class="schedule-text">{{ $t('commons.schedule.at') }}</b>
    <u-time-picker
      v-model="timeValue"
      :picker-options="{
        start: timePickerOptions.timeStart,
        end: timePickerOptions.timeEnd,
        step: timePickerOptions.timeStep,
      }"
      :placeholder="$t('commons.schedule.placeholder.time')"
      :disabled="disabled"
      :clearable="false"
      @change="handleChange"
    />
    <u-info v-if="timezone">{{ $t('commons.schedule.timezone', { timezone }) }}</u-info>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch, onMounted } from 'vue';
  import { DAYS_OF_WEEK } from '@/libs/utils/Date';
  import UInfo from '../others/UInfo.vue';
  import UPopper from '../others/UPopper.vue';
  import UTimePicker from './UTimePicker.vue';
  import { dsT } from '@/lib/i18n';

  interface Props {
    value: string | null;
    disabled?: boolean;
    options?: Record<string, string>;
    timezone?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    options: () => ({}),
  });

  const input = ref<string | null>(null);
  const dayValue = ref<string[]>([]);
  const timeValue = ref<string>('00:00');
  const isDaysOpen = ref(false);

  const dayOptions = computed(() =>
    Object.values(DAYS_OF_WEEK).map((value) => ({
      value,
      label: dsT(`commons.schedule.day.${value}`),
    }))
  );

  const selectedDaysLabel = computed(() => {
    const labels = dayValue.value
      .map((val) => dayOptions.value.find((opt) => opt.value === val)?.label ?? val)
      .filter(Boolean);
    if (labels.length > 2) {
      return `${labels[0]}, ${labels[1]} (+${labels.length - 2})`;
    }
    return labels.join(', ');
  });

  const timePickerOptions = computed(() => {
    const opts = {
      timeStart: '00:00',
      timeEnd: '23:30',
      timeStep: '00:30',
    };
    return { ...opts, ...props.options };
  });

  const parsedDayValue = computed(() => {
    if (input.value && input.value.split(' ').length === 6) {
      return input.value.split(' ')[5].split(',').filter(Boolean);
    }
    return [];
  });

  const parsedTimeValue = computed(() => {
    if (input.value && input.value.split(' ').length === 6) {
      const parts = input.value.split(' ');
      return `${parts[2].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    }
    return '00:00';
  });

  const formattedValue = computed(() => {
    if (dayValue.value.length === 0) {
      return null;
    }
    const order = dayOptions.value.map((o) => o.value);
    const sortedDays = [...dayValue.value]
      .sort((a, b) => order.indexOf(a as (typeof order)[0]) - order.indexOf(b as (typeof order)[0]))
      .join(',');
    const formattedHour = timeValue.value ? timeValue.value.split(':')[0] : '00';
    const formattedMinute = timeValue.value ? timeValue.value.split(':')[1] : '00';
    return `00 ${formattedMinute} ${formattedHour} * * ${sortedDays}`;
  });

  const emit = defineEmits(['change', 'input']);
  const handleChange = () => {
    input.value = formattedValue.value;
    emit('change', input.value);
    emit('input', input.value);
  };

  const toggleDay = (day: string) => {
    if (props.disabled) return;
    if (dayValue.value.includes(day)) {
      dayValue.value = dayValue.value.filter((item) => item !== day);
    } else {
      dayValue.value = [...dayValue.value, day];
    }
    handleChange();
  };

  const updateState = () => {
    dayValue.value = parsedDayValue.value;
    timeValue.value = parsedTimeValue.value;
  };

  watch(
    () => props.value,
    (val) => {
      input.value = val;
      updateState();
    }
  );

  onMounted(() => {
    input.value = props.value ?? null;
    updateState();
  });
</script>

<style lang="scss">
  .u-multi-day-schedule-input {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;

    .schedule-text {
      padding: 0 12px;

      &.-first {
        padding-left: 0;
      }
    }

    .day-selector-trigger {
      min-width: 180px;
      height: 40px;
      padding: 0 12px;
      border: 1px solid var(--color-input-border, var(--color-neutral-400));
      border-radius: 4px;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      font-size: var(--paragraph-03);
      text-align: left;
      cursor: pointer;

      .placeholder {
        color: var(--color-text-placeholder, var(--color-neutral-600));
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
  }

  .day-options-list {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .day-option {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px;
      cursor: pointer;
      color: var(--color-text-primary, var(--color-neutral-900));
      font-size: var(--paragraph-03);

      input {
        accent-color: var(--color-primary-button-bg, var(--color-blue-700));
      }
    }
  }
</style>
