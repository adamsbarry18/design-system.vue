<template>
  <div ref="rootRef" class="u-date-picker" :class="datepickerClass" @focusout="handleFocusOut">
    <div
      ref="triggerRef"
      class="u-date-picker__control"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      :aria-disabled="disabled ? 'true' : undefined"
      aria-haspopup="dialog"
      @click="togglePanel"
      @keydown.enter.prevent="togglePanel"
      @keydown.space.prevent="togglePanel"
      @keydown.esc.prevent="closePanel"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="u-date-picker__icon"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>

      <template v-if="isRange">
        <span :class="['u-date-picker__value', { '-placeholder': !rangeStartText }]">
          {{ rangeStartText || resolvedStartPlaceholder }}
        </span>
        <span class="u-date-picker__separator">-</span>
        <span :class="['u-date-picker__value', { '-placeholder': !rangeEndText }]">
          {{ rangeEndText || resolvedEndPlaceholder }}
        </span>
      </template>
      <span v-else :class="['u-date-picker__value', { '-placeholder': !singleText }]">
        {{ singleText || resolvedPlaceholder }}
      </span>

      <button
        v-if="showClear"
        type="button"
        class="u-date-picker__clear"
        aria-label="Clear date"
        @click.stop="clearValue"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>

    <teleport to="body">
      <div
        v-if="isOpen"
        :id="panelId"
        ref="panelRef"
        role="dialog"
        aria-label="Date picker"
        :class="['u-date-picker-popper', { '-shortcuts': computedShortcuts.length > 0 }]"
        :style="floatingStyle"
        @mousedown.prevent
        @keydown.esc.prevent="closePanel"
      >
        <aside v-if="computedShortcuts.length > 0" class="u-date-picker__sidebar">
          <button
            v-for="shortcut in computedShortcuts"
            :key="shortcut.text"
            type="button"
            class="u-date-picker__shortcut"
            @click="applyShortcut(shortcut)"
          >
            {{ shortcut.text }}
          </button>
        </aside>

        <div class="u-date-picker__body">
          <div class="u-date-picker__header">
            <button
              type="button"
              class="u-date-picker__nav"
              aria-label="Previous year"
              @click="shiftView(-1, 'year')"
            >
              «
            </button>
            <button
              type="button"
              class="u-date-picker__nav"
              aria-label="Previous month"
              @click="shiftView(-1, 'month')"
            >
              ‹
            </button>
            <span class="u-date-picker__title">{{ viewTitle }}</span>
            <button
              type="button"
              class="u-date-picker__nav"
              aria-label="Next month"
              @click="shiftView(1, 'month')"
            >
              ›
            </button>
            <button
              type="button"
              class="u-date-picker__nav"
              aria-label="Next year"
              @click="shiftView(1, 'year')"
            >
              »
            </button>
          </div>

          <div class="u-date-picker__weekdays" aria-hidden="true">
            <span v-for="day in weekdayLabels" :key="day" class="u-date-picker__weekday">{{ day }}</span>
          </div>

          <div class="u-date-picker__grid" role="grid">
            <button
              v-for="cell in calendarCells"
              :key="cell.key"
              type="button"
              class="u-date-picker__day"
              :class="{
                'is-outside': !cell.inCurrentMonth,
                'is-today': cell.isToday,
                'is-selected': cell.isSelected,
                'is-start': cell.isRangeStart,
                'is-end': cell.isRangeEnd,
                'is-in-range': cell.isInRange,
                'is-disabled': cell.isDisabled,
              }"
              :disabled="cell.isDisabled"
              :aria-label="cell.ariaLabel"
              :aria-current="cell.isToday ? 'date' : undefined"
              :aria-pressed="cell.isSelected || cell.isRangeStart || cell.isRangeEnd"
              @mouseenter="onDayHover(cell.date)"
              @click="onDayClick(cell.date, cell.isDisabled)"
            >
              {{ cell.day }}
            </button>
          </div>

          <div v-if="hasTime" class="u-date-picker__time">
            <template v-if="isRange">
              <label class="u-date-picker__time-field">
                <span>{{ resolvedStartPlaceholder }}</span>
                <input
                  type="time"
                  class="u-date-picker__time-input"
                  :value="startTimeStr"
                  @change="onStartTimeChange"
                />
              </label>
              <label class="u-date-picker__time-field">
                <span>{{ resolvedEndPlaceholder }}</span>
                <input
                  type="time"
                  class="u-date-picker__time-input"
                  :value="endTimeStr"
                  @change="onEndTimeChange"
                />
              </label>
            </template>
            <label v-else class="u-date-picker__time-field">
              <span>HH:mm</span>
              <input
                type="time"
                class="u-date-picker__time-input"
                :value="startTimeStr"
                @change="onSingleTimeChange"
              />
            </label>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import dayjs from 'dayjs';
  import { dsT, getDsLocale } from '@/lib/i18n';
  import { dsLogger } from '@/lib/logger';
  import { generateId } from '@/lib/id';
  import { useFloating } from '@/lib/floating';
  import type { Placement } from '@/lib/types';
  import { getDateFormatByLang, getDateTimeFormatByLang } from '@/libs/utils/Date';

  interface PickerInstance {
    emit: (event: 'pick', value: unknown) => void;
  }

  interface DatePickerShortcut {
    text: string;
    value?: () => Date | Date[];
    onClick?: (picker: PickerInstance) => void;
  }

  interface CalendarCell {
    key: string;
    date: Date;
    day: number;
    inCurrentMonth: boolean;
    isToday: boolean;
    isSelected: boolean;
    isRangeStart: boolean;
    isRangeEnd: boolean;
    isInRange: boolean;
    isDisabled: boolean;
    ariaLabel: string;
  }

  interface Props {
    modelValue?: Date | [Date, Date] | null;
    placeholder?: string;
    format?: string;
    type?: 'date' | 'datetime' | 'daterange' | 'datetimerange';
    defaultTime?: [Date, Date] | Date;
    startPlaceholder?: string;
    endPlaceholder?: string;
    shortcuts?: '' | 'future' | 'past' | 'around';
    customShortcuts?: DatePickerShortcut[];
    disabled?: boolean;
    disabledDate?: (date: Date) => boolean;
    clearable?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'date',
    disabled: false,
    clearable: true,
    shortcuts: 'future',
    modelValue: null,
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: Date | [Date, Date] | null): void;
    (e: 'change', value: Date | [Date, Date] | null): void;
    (e: 'blur', value: Date | [Date, Date] | null): void;
    (e: 'pick-shortcut', key: string): void;
  }>();

  const panelId = generateId('u-date-picker');
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLElement | null>(null);
  const panelRef = ref<HTMLElement | null>(null);
  const input = ref<Date | [Date, Date] | null>(null);
  const isOpen = ref(false);
  const viewDate = ref(dayjs());
  const draftStart = ref<Date | null>(null);
  const hoverDate = ref<Date | null>(null);
  const startTimeStr = ref('00:00');
  const endTimeStr = ref('23:59');
  const placement = ref<Placement>('bottom-start');

  const { floatingStyle } = useFloating({
    referenceRef: triggerRef,
    floatingRef: panelRef,
    placement,
    open: isOpen,
    offset: 4,
  });

  const isRange = computed(() => props.type === 'daterange' || props.type === 'datetimerange');
  const hasTime = computed(() => props.type === 'datetime' || props.type === 'datetimerange');
  const locale = computed(() => getDsLocale() || 'en');
  const firstDayOfWeek = computed(() => (locale.value === 'fr' ? 1 : 0));

  const datepickerClass = computed(() => ({
    '-disabled': props.disabled,
    '-range': isRange.value,
    '-open': isOpen.value,
  }));

  const defaultFormat = computed(() =>
    hasTime.value ? getDateTimeFormatByLang(locale.value) : getDateFormatByLang(locale.value)
  );
  const activeFormat = computed(() => props.format || defaultFormat.value);

  const resolvedPlaceholder = computed(
    () => props.placeholder || dsT('commons.date-picker.default-placeholder')
  );
  const resolvedStartPlaceholder = computed(
    () => props.startPlaceholder || dsT('commons.date-picker.default-start-placeholder')
  );
  const resolvedEndPlaceholder = computed(
    () => props.endPlaceholder || dsT('commons.date-picker.default-end-placeholder')
  );

  const singleText = computed(() => {
    if (!input.value || Array.isArray(input.value)) return '';
    return dayjs(input.value).format(activeFormat.value);
  });

  const rangeStartText = computed(() => {
    if (!Array.isArray(input.value) || !input.value[0]) return '';
    return dayjs(input.value[0]).format(activeFormat.value);
  });

  const rangeEndText = computed(() => {
    if (!Array.isArray(input.value) || !input.value[1]) return '';
    return dayjs(input.value[1]).format(activeFormat.value);
  });

  const showClear = computed(() => {
    if (!props.clearable || props.disabled) return false;
    return input.value !== null;
  });

  const viewTitle = computed(() => {
    try {
      return new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric' }).format(
        viewDate.value.toDate()
      );
    } catch {
      return viewDate.value.format('MMM YYYY');
    }
  });

  const weekdayLabels = computed<string[]>(() => {
    const start = firstDayOfWeek.value;
    const labels: string[] = [];
    const baseSunday = new Date(2023, 0, 1);
    for (let i = 0; i < 7; i += 1) {
      const dayIdx = (start + i) % 7;
      const d = new Date(baseSunday);
      d.setDate(baseSunday.getDate() + dayIdx);
      try {
        labels.push(new Intl.DateTimeFormat(locale.value, { weekday: 'short' }).format(d));
      } catch {
        labels.push(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIdx]);
      }
    }
    return labels;
  });

  const calendarCells = computed<CalendarCell[]>(() => {
    const monthStart = viewDate.value.startOf('month');
    const startOffset = (monthStart.day() - firstDayOfWeek.value + 7) % 7;
    const gridStart = monthStart.subtract(startOffset, 'day');
    const today = dayjs();

    const selectedSingle = !isRange.value && input.value instanceof Date ? dayjs(input.value) : null;
    const rangeStart =
      isRange.value && draftStart.value
        ? dayjs(draftStart.value)
        : isRange.value && Array.isArray(input.value)
          ? dayjs(input.value[0])
          : null;
    const rangeEnd =
      isRange.value && draftStart.value && hoverDate.value
        ? dayjs(hoverDate.value)
        : isRange.value && !draftStart.value && Array.isArray(input.value)
          ? dayjs(input.value[1])
          : null;

    const orderedStart =
      rangeStart && rangeEnd && rangeEnd.isBefore(rangeStart, 'day') ? rangeEnd : rangeStart;
    const orderedEnd = rangeStart && rangeEnd && rangeEnd.isBefore(rangeStart, 'day') ? rangeStart : rangeEnd;

    const cells: CalendarCell[] = [];
    for (let i = 0; i < 42; i += 1) {
      const current = gridStart.add(i, 'day');
      const date = current.toDate();
      const isDisabled = props.disabledDate ? Boolean(props.disabledDate(date)) : false;
      const isRangeStart = Boolean(orderedStart && current.isSame(orderedStart, 'day'));
      const isRangeEnd = Boolean(orderedEnd && current.isSame(orderedEnd, 'day'));
      const isInRange = Boolean(
        orderedStart &&
        orderedEnd &&
        current.isAfter(orderedStart, 'day') &&
        current.isBefore(orderedEnd, 'day')
      );

      let ariaLabel = current.format('YYYY-MM-DD');
      try {
        ariaLabel = new Intl.DateTimeFormat(locale.value, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(date);
      } catch {
        // Fallback already set
      }

      cells.push({
        key: current.format('YYYY-MM-DD'),
        date,
        day: current.date(),
        inCurrentMonth: current.month() === viewDate.value.month(),
        isToday: current.isSame(today, 'day'),
        isSelected: Boolean(selectedSingle && current.isSame(selectedSingle, 'day')),
        isRangeStart,
        isRangeEnd,
        isInRange,
        isDisabled,
        ariaLabel,
      });
    }
    return cells;
  });

  const shortcutModifier = computed(() => (props.shortcuts === 'past' ? -1 : 1));

  const generateRangeShortcuts = (
    shortcuts: Record<string, { range: number; modifier?: number }>
  ): DatePickerShortcut[] => {
    return Object.keys(shortcuts).map((key) => {
      const { range, modifier } = shortcuts[key];
      const computedModifier = modifier !== undefined ? modifier : shortcutModifier.value;
      return {
        text: dsT(`commons.date-picker.shortcut.${props.shortcuts}.${key}`),
        onClick: (picker: PickerInstance) => {
          const now = dayjs();
          const target = dayjs().add(computedModifier * range, 'millisecond');
          picker.emit('pick', computedModifier < 0 ? [target, now] : [now, target]);
          emit('pick-shortcut', key);
        },
      };
    });
  };

  const datePickerShortcuts = computed<DatePickerShortcut[]>(() => {
    const shortcuts: Record<string, { range: number; modifier?: number }> = {
      today: { range: 0 },
      '1-day.single': { range: 3600 * 1000 * 24 },
      '7_last_days.single': { range: 3600 * 1000 * 24 * 7 },
      '30_last_days.single': { range: 3600 * 1000 * 24 * 30 },
      '90_last_days.single': { range: 3600 * 1000 * 24 * 90 },
      '180_last_days.single': { range: 3600 * 1000 * 24 * 180 },
      '365_last_days.single': { range: 3600 * 1000 * 24 * 365 },
    };
    const modifier = shortcutModifier.value;
    const shortcutLabel = props.shortcuts;

    return Object.keys(shortcuts).map((key) => ({
      text: dsT(`commons.date-picker.shortcut.${shortcutLabel}.${key}`),
      onClick: (picker: PickerInstance) => {
        const target = dayjs().add(modifier * shortcuts[key].range, 'millisecond');
        picker.emit('pick', target);
        emit('pick-shortcut', key);
      },
    }));
  });

  const dateRangeShortcuts = computed(() =>
    generateRangeShortcuts({
      '1-day.range': { range: 3600 * 1000 * 24, modifier: 1 },
      '7_last_days.range': { range: 3600 * 1000 * 24 * 7, modifier: 1 },
      '30_last_days.range': { range: 3600 * 1000 * 24 * 30, modifier: 1 },
      '90_last_days.range': { range: 3600 * 1000 * 24 * 90, modifier: 1 },
      '180_last_days.range': { range: 3600 * 1000 * 24 * 180, modifier: 1 },
      '365_last_days.range': { range: 3600 * 1000 * 24 * 365, modifier: 1 },
    })
  );

  const dateRangeAroundShortcuts = computed(() =>
    generateRangeShortcuts({
      '6_last_months.range': { range: 3600 * 1000 * 24 * 185, modifier: -1 },
      '3_last_months.range': { range: 3600 * 1000 * 24 * 95, modifier: -1 },
      '1-day.range': { range: 3600 * 1000 * 24 },
      '3_next_months.range': { range: 3600 * 1000 * 24 * 95, modifier: 1 },
      '6_next_months.range': { range: 3600 * 1000 * 24 * 185, modifier: 1 },
    })
  );

  const computedShortcuts = computed<DatePickerShortcut[]>(() => {
    if (props.customShortcuts) return props.customShortcuts;
    if (!props.shortcuts) return [];
    if (isRange.value) {
      return props.shortcuts === 'around' ? dateRangeAroundShortcuts.value : dateRangeShortcuts.value;
    }
    return datePickerShortcuts.value;
  });

  const toDate = (val: unknown): Date | null => {
    if (!val) return null;
    if (val instanceof Date) return val;
    if (dayjs.isDayjs(val)) return val.toDate();
    if (typeof val === 'string' || typeof val === 'number') {
      const parsed = new Date(val);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  };

  const formatInput = (value: unknown): Date | [Date, Date] | null => {
    if (value === null || value === undefined) return null;

    if (isRange.value) {
      if (Array.isArray(value) && value.length === 2) {
        const d1 = toDate(value[0]);
        const d2 = toDate(value[1]);
        return d1 && d2 ? [d1, d2] : null;
      }
      return null;
    }

    if (Array.isArray(value)) {
      dsLogger.warn('UDatePicker received an array for a non-range type. Using the first element.');
      return toDate(value[0]);
    }
    return toDate(value);
  };

  const applyTimeString = (date: Date, time: string): Date => {
    const [hours, minutes] = time.split(':').map((n) => Number.parseInt(n, 10));
    const next = new Date(date);
    next.setHours(Number.isFinite(hours) ? hours : 0, Number.isFinite(minutes) ? minutes : 0, 0, 0);
    return next;
  };

  const syncTimesFromInput = () => {
    if (Array.isArray(input.value)) {
      startTimeStr.value = dayjs(input.value[0]).format('HH:mm');
      endTimeStr.value = dayjs(input.value[1]).format('HH:mm');
    } else if (input.value instanceof Date) {
      startTimeStr.value = dayjs(input.value).format('HH:mm');
    } else if (Array.isArray(props.defaultTime)) {
      startTimeStr.value = dayjs(props.defaultTime[0]).format('HH:mm');
      endTimeStr.value = dayjs(props.defaultTime[1]).format('HH:mm');
    } else if (props.defaultTime instanceof Date) {
      startTimeStr.value = dayjs(props.defaultTime).format('HH:mm');
    }
  };

  const emitValue = (value: Date | [Date, Date] | null) => {
    input.value = value;
    emit('update:modelValue', value);
    emit('change', value);
  };

  const openPanel = () => {
    if (props.disabled) return;
    if (Array.isArray(input.value)) {
      viewDate.value = dayjs(input.value[0]);
    } else if (input.value instanceof Date) {
      viewDate.value = dayjs(input.value);
    } else {
      viewDate.value = dayjs();
    }
    syncTimesFromInput();
    draftStart.value = null;
    hoverDate.value = null;
    isOpen.value = true;
  };

  const closePanel = () => {
    if (!isOpen.value) return;
    isOpen.value = false;
    draftStart.value = null;
    hoverDate.value = null;
    emit('blur', input.value);
  };

  const togglePanel = () => {
    if (props.disabled) return;
    if (isOpen.value) {
      closePanel();
    } else {
      openPanel();
    }
  };

  const clearValue = () => {
    if (props.disabled) return;
    emitValue(null);
    closePanel();
  };

  const shiftView = (amount: number, unit: 'month' | 'year') => {
    viewDate.value = viewDate.value.add(amount, unit);
  };

  const onDayHover = (date: Date) => {
    if (isRange.value && draftStart.value) {
      hoverDate.value = date;
    }
  };

  const onDayClick = (date: Date, isDisabled: boolean) => {
    if (isDisabled) return;

    if (!isRange.value) {
      const nextDate = hasTime.value ? applyTimeString(date, startTimeStr.value) : date;
      emitValue(nextDate);
      if (!hasTime.value) {
        closePanel();
      }
      return;
    }

    if (!draftStart.value) {
      draftStart.value = date;
      hoverDate.value = date;
      return;
    }

    const first = draftStart.value;
    const [rawStart, rawEnd] = date.getTime() < first.getTime() ? [date, first] : [first, date];
    const start = hasTime.value ? applyTimeString(rawStart, startTimeStr.value) : rawStart;
    const end = hasTime.value ? applyTimeString(rawEnd, endTimeStr.value) : rawEnd;
    emitValue([start, end]);
    draftStart.value = null;
    hoverDate.value = null;
    if (!hasTime.value) {
      closePanel();
    }
  };

  const onSingleTimeChange = (event: Event) => {
    const val = (event.target as HTMLInputElement).value;
    if (!val) return;
    startTimeStr.value = val;
    const base = input.value instanceof Date ? input.value : new Date();
    emitValue(applyTimeString(base, val));
  };

  const onStartTimeChange = (event: Event) => {
    const val = (event.target as HTMLInputElement).value;
    if (!val) return;
    startTimeStr.value = val;
    if (Array.isArray(input.value)) {
      emitValue([applyTimeString(input.value[0], val), input.value[1]]);
    }
  };

  const onEndTimeChange = (event: Event) => {
    const val = (event.target as HTMLInputElement).value;
    if (!val) return;
    endTimeStr.value = val;
    if (Array.isArray(input.value)) {
      emitValue([input.value[0], applyTimeString(input.value[1], val)]);
    }
  };

  const applyShortcut = (shortcut: DatePickerShortcut) => {
    if (typeof shortcut.onClick === 'function') {
      shortcut.onClick({
        emit: (eventName, picked) => {
          if (eventName === 'pick') {
            emitValue(formatInput(picked));
            closePanel();
          }
        },
      });
      return;
    }
    if (typeof shortcut.value === 'function') {
      emitValue(formatInput(shortcut.value()));
      closePanel();
    }
  };

  const handleFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (related && (rootRef.value?.contains(related) || panelRef.value?.contains(related))) {
      return;
    }
    closePanel();
  };

  const onDocumentMousedown = (event: MouseEvent) => {
    if (!isOpen.value) return;
    const target = event.target as Node;
    if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
      return;
    }
    closePanel();
  };

  watch(
    () => props.modelValue,
    (val) => {
      input.value = formatInput(val);
    },
    { immediate: true }
  );

  onMounted(() => {
    document.addEventListener('mousedown', onDocumentMousedown);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocumentMousedown);
  });
</script>

<style lang="scss">
  .u-date-picker {
    position: relative;
    width: 100%;
    max-width: 320px;
    font-size: var(--paragraph-03);

    &.-range {
      max-width: 400px;
    }

    &__control {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 35px;
      padding: 0 10px 0 12px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-white);
      color: var(--color-neutral-900);
      cursor: pointer;

      &:hover {
        border-color: var(--color-input-border-hover);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
        border-color: var(--color-primary-500);
      }
    }

    &.-error &__control {
      border-color: var(--color-status-error);
    }

    &.-disabled &__control {
      background-color: var(--color-input-disabled-background);
      border-color: var(--color-input-disabled-border);
      color: var(--color-neutral-600);
      cursor: not-allowed;

      &:hover {
        border-color: var(--color-input-disabled-border);
      }
    }

    &__icon {
      flex-shrink: 0;
      color: var(--color-neutral-600);
    }

    &__value {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &.-placeholder {
        color: var(--color-neutral-500);
      }
    }

    &__separator {
      flex-shrink: 0;
      color: var(--color-neutral-500);
    }

    &__clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      padding: 2px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--color-neutral-600);
      cursor: pointer;

      &:hover {
        color: var(--color-neutral-900);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }
  }

  .u-date-picker-popper {
    z-index: 2600;
    display: flex;
    border: 1px solid var(--color-input-border, var(--color-neutral-300));
    border-radius: 6px;
    background-color: var(--color-background-white, #ffffff);
    color: var(--color-text-primary, var(--color-neutral-900));
    box-shadow: var(--box-shadow-xl);
    overflow: hidden;

    .u-date-picker__sidebar {
      display: flex;
      flex-direction: column;
      width: 150px;
      padding: 6px 0;
      border-right: 1px solid var(--color-neutral-200);
      max-height: 320px;
      overflow-y: auto;
    }

    .u-date-picker__shortcut {
      width: 100%;
      padding: 8px 12px;
      border: 0;
      background: transparent;
      color: var(--color-neutral-900);
      font-size: var(--paragraph-03);
      text-align: left;
      cursor: pointer;

      &:hover {
        background-color: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -2px;
      }
    }

    .u-date-picker__body {
      padding: 12px;
      width: 280px;
    }

    .u-date-picker__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      gap: 4px;
    }

    .u-date-picker__title {
      flex: 1 1 auto;
      text-align: center;
      font-size: var(--paragraph-02);
      font-weight: 600;
      text-transform: capitalize;
    }

    .u-date-picker__nav {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--color-neutral-700);
      font-size: 16px;
      cursor: pointer;

      &:hover {
        background-color: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }

    .u-date-picker__weekdays,
    .u-date-picker__grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }

    .u-date-picker__weekday {
      text-align: center;
      font-size: var(--caption);
      font-weight: 600;
      color: var(--color-neutral-600);
      padding: 4px 0;
      text-transform: capitalize;
    }

    .u-date-picker__day {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 32px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--color-neutral-900);
      font-size: var(--paragraph-03);
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: var(--color-neutral-100);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -2px;
      }

      &.is-outside {
        color: var(--color-neutral-400);
      }

      &.is-today {
        color: var(--color-primary-500);
        font-weight: 700;
      }

      &.is-in-range {
        background-color: var(--color-neutral-100);
        border-radius: 0;
      }

      &.is-selected,
      &.is-start,
      &.is-end {
        background-color: var(--color-primary-500);
        color: var(--color-white);
        font-weight: 600;
      }

      &.is-disabled {
        color: var(--color-neutral-300);
        cursor: not-allowed;
      }
    }

    .u-date-picker__time {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--color-neutral-200);
    }

    .u-date-picker__time-field {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: var(--caption);
      color: var(--color-neutral-600);
    }

    .u-date-picker__time-input {
      height: 30px;
      padding: 0 8px;
      border: 1px solid var(--color-input-border);
      border-radius: 4px;
      background-color: var(--color-white);
      color: var(--color-neutral-900);
      font-size: var(--paragraph-03);

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: 1px;
      }
    }
  }
</style>
