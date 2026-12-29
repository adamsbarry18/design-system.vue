import { ref } from 'vue';
import enLocale from '../locales/en.json';
import frLocale from '../locales/fr.json';

export type DsLocale = string;
export type DsMessages = Record<string, string>;
export type DsDateFormat =
  | 'minuteHour'
  | 'minuteHourSecond'
  | 'dayMonth'
  | 'monthYear'
  | 'longMonthYear'
  | 'dayMonthYear'
  | 'tiny'
  | 'short'
  | 'middle'
  | 'long'
  | (string & {});

export type TranslateFn = (
  key: string,
  namedOrCount?: Record<string, unknown> | number,
  named?: Record<string, unknown>
) => string;

export type FormatDateFn = (value: Date | number | string, format?: DsDateFormat) => string;

export type FormatNumberFn = (
  value: number,
  formatOrOptions?: string | Intl.NumberFormatOptions
) => string;

export type HasKeyFn = (key: string) => boolean;

export interface DsI18nConfig {
  locale?: DsLocale;
  messages?: Record<DsLocale, DsMessages>;
  t?: TranslateFn;
  te?: HasKeyFn;
  d?: FormatDateFn;
  n?: FormatNumberFn;
}

const DEFAULT_DATE_FORMATS: Record<string, Intl.DateTimeFormatOptions> = {
  minuteHour: { hour: 'numeric', minute: 'numeric', hour12: false },
  minuteHourSecond: { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false },
  dayMonth: { day: 'numeric', month: 'short' },
  monthYear: { month: 'short', year: 'numeric' },
  longMonthYear: { month: 'long', year: 'numeric' },
  dayMonthYear: { year: 'numeric', month: 'long', day: 'numeric' },
  tiny: { month: 'numeric', day: 'numeric' },
  short: { year: 'numeric', month: 'numeric', day: 'numeric' },
  middle: {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  },
  long: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  },
};

const DEFAULT_NUMBER_FORMATS: Record<string, Intl.NumberFormatOptions> = {
  currency: { style: 'currency', currency: 'EUR' },
  longCurrency: { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 },
  shortCurrency: { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 },
  percent: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 },
  longNumber: { minimumFractionDigits: 0, maximumFractionDigits: 0 },
  number: { minimumFractionDigits: 0, maximumFractionDigits: 2 },
};

const dsLocaleRef = ref<DsLocale>('fr');
const dsMessages: Record<DsLocale, DsMessages> = {
  en: { ...(enLocale as DsMessages) },
  fr: { ...(frLocale as DsMessages) },
};

let customTranslator: TranslateFn | null = null;
let customHasKey: HasKeyFn | null = null;
let customDateFormatter: FormatDateFn | null = null;
let customNumberFormatter: FormatNumberFn | null = null;
let localeGetter: (() => DsLocale) | null = null;
let localeSetter: ((locale: DsLocale) => void) | null = null;

function resolveMessage(key: string, locale: DsLocale): string {
  return dsMessages[locale]?.[key] ?? dsMessages.en?.[key] ?? key;
}

function selectPlural(template: string, count: number): string {
  const parts = template.split('|').map((part) => part.trim());
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return count === 1 ? parts[0] : parts[1];
  if (count === 0) return parts[0];
  if (count === 1) return parts[1];
  return parts[2];
}

function interpolate(template: string, params: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    const val = params[token];
    return val === undefined || val === null ? match : String(val);
  });
}

export function getDsLocale(): DsLocale {
  return localeGetter ? localeGetter() : dsLocaleRef.value;
}

export function setDsLocale(locale: DsLocale): void {
  dsLocaleRef.value = locale;
  if (localeSetter) {
    localeSetter(locale);
  }
}

export function bindDsLocaleGetter(getter: () => DsLocale): void {
  localeGetter = getter;
}

export function bindDsLocaleSetter(setter: (locale: DsLocale) => void): void {
  localeSetter = setter;
}

export function configureDsI18n(config: DsI18nConfig): void {
  if (config.locale) {
    dsLocaleRef.value = config.locale;
  }
  if (config.messages) {
    for (const [lang, entries] of Object.entries(config.messages)) {
      dsMessages[lang] = { ...(dsMessages[lang] ?? {}), ...entries };
    }
  }
  if (config.t) {
    customTranslator = config.t;
  }
  if (config.te) {
    customHasKey = config.te;
  }
  if (config.d) {
    customDateFormatter = config.d;
  }
  if (config.n) {
    customNumberFormatter = config.n;
  }
}

export function dsT(
  key: string,
  namedOrCount?: Record<string, unknown> | number,
  named?: Record<string, unknown>
): string {
  if (customTranslator) {
    return customTranslator(key, namedOrCount, named);
  }
  const locale = getDsLocale();
  const raw = resolveMessage(key, locale);

  if (typeof namedOrCount === 'number') {
    const selected = selectPlural(raw, namedOrCount);
    return interpolate(selected, { count: namedOrCount, ...(named ?? {}) });
  }
  if (namedOrCount && typeof namedOrCount === 'object') {
    const count = typeof namedOrCount.count === 'number' ? namedOrCount.count : undefined;
    const selected = count !== undefined ? selectPlural(raw, count) : raw;
    return interpolate(selected, namedOrCount);
  }
  return raw;
}

export function dsTe(key: string): boolean {
  if (customHasKey) {
    return customHasKey(key);
  }
  const locale = getDsLocale();
  return Boolean(dsMessages[locale]?.[key] ?? dsMessages.en?.[key]);
}

export function dsD(value: Date | number | string, format: DsDateFormat = 'middle'): string {
  if (customDateFormatter) {
    return customDateFormatter(value, format);
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const locale = getDsLocale();
  const options = DEFAULT_DATE_FORMATS[format] ?? DEFAULT_DATE_FORMATS.middle;
  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function dsN(value: number, formatOrOptions?: string | Intl.NumberFormatOptions): string {
  if (customNumberFormatter) {
    return customNumberFormatter(value, formatOrOptions);
  }
  const locale = getDsLocale();
  const options =
    typeof formatOrOptions === 'string'
      ? (DEFAULT_NUMBER_FORMATS[formatOrOptions] ?? DEFAULT_NUMBER_FORMATS.number)
      : (formatOrOptions ?? DEFAULT_NUMBER_FORMATS.number);
  return new Intl.NumberFormat(locale, options).format(value);
}

export function useDsI18n() {
  return {
    locale: dsLocaleRef,
    t: dsT,
    te: dsTe,
    d: dsD,
    n: dsN,
    getLocale: getDsLocale,
    setLocale: setDsLocale,
  };
}
