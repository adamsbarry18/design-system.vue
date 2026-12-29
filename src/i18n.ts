import { createI18n } from 'vue-i18n';
import { bindDsLocaleGetter, bindDsLocaleSetter, configureDsI18n } from './lib/i18n';

import enLocale from './locales/en.json';
import frLocale from './locales/fr.json';

const dateTimeFormats = {
  en: {
    minuteHour: { hour: 'numeric', minute: 'numeric', hour12: false },
    minuteHourSecond: {
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    },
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
  },
  fr: {
    minuteHour: { hour: 'numeric', minute: 'numeric', hour12: false },
    minuteHourSecond: {
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    },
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
  },
} as const;

const numberFormats = {
  en: {
    currency: {
      style: 'currency',
      currency: 'EUR',
    },
    longCurrency: {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
    shortCurrency: {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    percent: {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    },
    longNumber: {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
    number: {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  },
  fr: {
    currency: {
      style: 'currency',
      currency: 'EUR',
    },
    longCurrency: {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
    shortCurrency: {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    percent: {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    },
    longNumber: {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
    number: {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  },
} as const;

const storedLanguage =
  typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('language') : null;
const initialLocale = storedLanguage === 'en' || storedLanguage === 'fr' ? storedLanguage : 'fr';

const i18n = createI18n({
  legacy: false,
  locale: initialLocale,
  fallbackLocale: 'en',
  globalInjection: true,
  warnHtmlMessage: true,
  messages: {
    en: enLocale,
    fr: frLocale,
  },
  datetimeFormats: dateTimeFormats,
  numberFormats,
});

export default i18n;

// Bridge the demo/Storybook vue-i18n instance into the decoupled design system i18n layer.
bindDsLocaleGetter(() => i18n.global.locale.value);
bindDsLocaleSetter((lang) => {
  if (lang === 'en' || lang === 'fr') {
    i18n.global.locale.value = lang;
  }
});
configureDsI18n({
  locale: i18n.global.locale.value,
  t: (key, namedOrCount, named) => {
    if (typeof namedOrCount === 'number') {
      return i18n.global.t(key, namedOrCount, (named ?? {}) as Record<string, unknown>);
    }
    return namedOrCount ? i18n.global.t(key, namedOrCount) : i18n.global.t(key);
  },
  te: (key) => i18n.global.te(key),
  d: (value, format) =>
    format ? i18n.global.d(value as Date | number, format as string) : i18n.global.d(value as Date | number),
  n: (value, formatOrOptions) =>
    typeof formatOrOptions === 'string'
      ? i18n.global.n(value, formatOrOptions)
      : i18n.global.n(value, formatOrOptions ?? {}),
});

if (import.meta.hot) {
  import.meta.hot.accept('./locales/en.json', (updatedEnLocale) => {
    if (updatedEnLocale?.default) {
      i18n.global.mergeLocaleMessage('en', updatedEnLocale.default);
    }
  });
  import.meta.hot.accept('./locales/fr.json', (updatedFrLocale) => {
    if (updatedFrLocale?.default) {
      i18n.global.mergeLocaleMessage('fr', updatedFrLocale.default);
    }
  });
}
