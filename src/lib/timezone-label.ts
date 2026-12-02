import { createCalendarI18n, type CalendarLocale } from "@/lib/calendar-locale";
import { zhTimeZoneCities } from "@/lib/timezone-cities-zh";

/**
 * Returns the short timezone label for `date` in `timeZone` (the runtime's
 * zone when omitted), e.g. "EDT", "UTC", "GMT-3" or "GMT+5:30".
 *
 * Zones without a localized abbreviation are reported by `Intl` as a GMT
 * offset, which is returned as-is so every zone gets a visible label.
 * Returns an empty string only if the runtime provides no timezone name.
 */
export function getTimeZoneLabel(
  date: Date,
  timeZone?: string,
  locale?: CalendarLocale,
): string {
  const parts = new Intl.DateTimeFormat(createCalendarI18n(locale).language, {
    timeZone,
    timeZoneName: "short",
  }).formatToParts(date);

  return parts.find((part) => part.type === "timeZoneName")?.value ?? "";
}

/**
 * Returns the localized exemplar city of an IANA timezone, e.g. "Sao
 * Paulo" or "圣保罗" for "America/Sao_Paulo". Zones without a city
 * ("UTC", "Etc/GMT+3") return an empty string.
 */
export function getTimeZoneCity(
  timeZone: string,
  locale?: CalendarLocale,
): string {
  if (!timeZone.includes("/") || timeZone.startsWith("Etc/")) return "";
  const city = timeZone.slice(timeZone.lastIndexOf("/") + 1).replace(/_/g, " ");
  const { language, t } = createCalendarI18n(locale);
  return language === "zh-CN" ? (zhTimeZoneCities[timeZone] ?? t(city)) : city;
}

/**
 * Returns the short timezone label followed by the zone's city, e.g.
 * "GMT-3 Sao Paulo" or "EDT New York", for `timeZone` (the runtime's zone
 * when omitted). Zones without a city return the label alone, and a name
 * the runtime doesn't know ("Mars/Olympus") is returned as given.
 */
export function getTimeZoneDisplayName(
  date: Date,
  timeZone?: string,
  locale?: CalendarLocale,
): string {
  const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  let label: string;
  try {
    label = getTimeZoneLabel(date, zone, locale);
  } catch {
    // `Intl` throws a RangeError on an unknown zone
    return zone;
  }
  const city = getTimeZoneCity(zone, locale);
  if (!city) return label;
  return `${label} ${city}`;
}
