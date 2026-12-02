"use client";

import * as React from "react";

import { createCalendarI18n, type CalendarLocale } from "@/lib/calendar-locale";

const CalendarI18nContext = React.createContext(createCalendarI18n());

export interface CalendarI18nProviderProps {
  locale?: CalendarLocale;
  children?: React.ReactNode;
}

/** Sets the display language for calendar components and nested providers. */
export function CalendarI18nProvider({
  locale,
  children,
}: CalendarI18nProviderProps) {
  const inherited = useCalendarI18n();
  const value = locale === undefined ? inherited : createCalendarI18n(locale);
  return (
    <CalendarI18nContext.Provider value={value}>
      {children}
    </CalendarI18nContext.Provider>
  );
}

/** Resolves calendar messages and date formats from the nearest provider. */
export function useCalendarI18n() {
  return React.useContext(CalendarI18nContext);
}
