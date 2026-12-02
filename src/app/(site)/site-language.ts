import { cookies, headers } from "next/headers";
import { cache } from "react";

import type { CalendarLanguage } from "@/lib/calendar-locale";

export const LANGUAGE_COOKIE = "calendar-locale";

export function isSiteLanguage(
  value: string | undefined,
): value is CalendarLanguage {
  return value === "en-US" || value === "zh-CN";
}

function negotiateLanguage(acceptLanguage: string): CalendarLanguage {
  let language: CalendarLanguage = "en-US";
  let bestWeight = 0;
  for (const preference of acceptLanguage.split(",")) {
    const [tag, parameter] = preference.trim().toLowerCase().split(";");
    const base = tag.split("-")[0];
    if (base !== "zh" && base !== "en" && base !== "*") continue;
    const match = parameter
      ?.trim()
      .match(/^q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/);
    const weight = parameter === undefined ? 1 : Number(match?.[1] ?? 0);
    if (weight > bestWeight) {
      bestWeight = weight;
      language = base === "zh" ? "zh-CN" : "en-US";
    }
  }
  return language;
}

export const getSiteLanguage = cache(async (): Promise<CalendarLanguage> => {
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isSiteLanguage(saved)) return saved;
  return negotiateLanguage((await headers()).get("accept-language") ?? "");
});
