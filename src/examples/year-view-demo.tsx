"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import * as React from "react";

import { CalendarProvider } from "@/components/calendar-provider";
import { YearView } from "@/components/year-view";
import { createSampleEvents } from "@/lib/sample-events";

export function YearViewDemo() {
  const { locale } = useCalendarI18n();
  // The provider reads its initial events once, so create them once
  const [initialEvents] = React.useState(() =>
    createSampleEvents(new Date(), undefined, locale),
  );

  return (
    <CalendarProvider defaultView="year" defaultEvents={initialEvents}>
      <YearView />
    </CalendarProvider>
  );
}
