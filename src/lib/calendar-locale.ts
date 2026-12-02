import type { Locale } from "date-fns";
import { enUS, zhCN } from "date-fns/locale";

import { zhCNMessages } from "@/lib/calendar-messages";

export type CalendarLocale = Locale | string;

export type CalendarLanguage = "en-US" | "zh-CN";

type MessageValues = Readonly<Record<string, string | number>>;

export interface CalendarI18n {
  /** The language used for the calendar's built-in messages. */
  language: CalendarLanguage;
  /** The locale used by date-fns. */
  locale: Locale;
  /** The language tag used for Intl formatting. */
  intlLocale: string;
  /** Translates an English message template, replacing any named placeholders. */
  t: (message: string, values?: MessageValues) => string;
}

function canonicalLocale(code: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(code.replaceAll("_", "-"))[0];
  } catch {
    return undefined;
  }
}

const locales = new WeakMap<Locale, CalendarI18n>();

/** Resolves a language tag or a date-fns locale. Unknown tags use English. */
export function createCalendarI18n(input?: CalendarLocale): CalendarI18n {
  const locale =
    typeof input === "string"
      ? canonicalLocale(input)?.split("-")[0] === "zh"
        ? zhCN
        : enUS
      : (input ?? enUS);
  const cached = locales.get(locale);
  if (cached) return cached;

  const intlLocale = canonicalLocale(locale.code) ?? "en-US";
  const language = intlLocale.split("-")[0] === "zh" ? "zh-CN" : "en-US";
  const i18n: CalendarI18n = {
    language,
    locale,
    intlLocale,
    t(message, values) {
      const template =
        language === "zh-CN" &&
        Object.prototype.hasOwnProperty.call(zhCNMessages, message)
          ? zhCNMessages[message]
          : message;
      if (!values) return template;
      return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
        Object.prototype.hasOwnProperty.call(values, key)
          ? String(values[key])
          : placeholder,
      );
    },
  };
  locales.set(locale, i18n);
  return i18n;
}

/** Formats a human-readable date in the locale's field order. */
export function formatCalendarDate(
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale?: CalendarLocale,
): string {
  return new Intl.DateTimeFormat(
    createCalendarI18n(locale).intlLocale,
    options,
  ).format(date);
}
