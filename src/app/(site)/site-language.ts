import { cookies, headers } from "next/headers";
import { cache } from "react";

import type { CalendarLanguage } from "@/lib/calendar-locale";

export const LANGUAGE_COOKIE = "calendar-locale";

export function isSiteLanguage(
  value: string | undefined,
): value is CalendarLanguage {
  return value === "en-US" || value === "zh-CN";
}

const LANGUAGES = ["en-US", "zh-CN"] as const;

export function negotiateLanguage(acceptLanguage: string): CalendarLanguage {
  const preferences = acceptLanguage.split(",").flatMap((preference, index) => {
    const [range, parameter] = preference.trim().toLowerCase().split(";");
    const tag = range.trim();
    if (!/^(?:\*|[a-z]{1,8}(?:-[a-z0-9]{1,8})*)$/.test(tag)) return [];
    const quality = parameter?.match(
      /^\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)\s*$/,
    );
    if (parameter !== undefined && !quality) return [];
    return [{ tag, weight: quality ? Number(quality[1]) : 1, index }];
  });

  let language: CalendarLanguage = "en-US";
  let best: { weight: number; index: number; specificity: number } | undefined;
  for (const candidate of LANGUAGES) {
    const code = candidate.toLowerCase();
    const base = code.split("-")[0];
    const matches = preferences.flatMap((preference) => {
      const { tag } = preference;
      if (tag === code) return [{ ...preference, specificity: 3 }];
      if (tag === base) return [{ ...preference, specificity: 2 }];
      if (tag.startsWith(`${base}-`) && preference.weight > 0) {
        return [{ ...preference, specificity: 1 }];
      }
      return tag === "*" ? [{ ...preference, specificity: 0 }] : [];
    });
    // A specific rejection overrides a positive wildcard for that language.
    matches.sort(
      (a, b) => b.specificity - a.specificity || b.weight - a.weight,
    );
    const match = matches[0];
    if (!match || match.weight === 0) continue;
    if (
      !best ||
      match.weight > best.weight ||
      (match.weight === best.weight &&
        (best.specificity === 0
          ? match.specificity > 0
          : match.specificity > 0 && match.index < best.index))
    ) {
      best = match;
      language = candidate;
    }
  }
  return language;
}

export const getSiteLanguage = cache(async (): Promise<CalendarLanguage> => {
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isSiteLanguage(saved)) return saved;
  return negotiateLanguage((await headers()).get("accept-language") ?? "");
});
