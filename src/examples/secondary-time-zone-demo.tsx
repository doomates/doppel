"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import * as React from "react";

import { CalendarProvider } from "@/components/calendar-provider";
import { WeekView } from "@/components/week-view";
import { createSampleEvents } from "@/lib/sample-events";

export function SecondaryTimeZoneDemo() {
  const { locale } = useCalendarI18n();
  // The provider reads its initial events once, so create them once
  const [initialEvents] = React.useState(() =>
    createSampleEvents(new Date(), undefined, locale),
  );

  return (
    <CalendarProvider
      defaultEvents={initialEvents}
      // India's hours beside yours, half an hour off any whole-hour zone
      secondaryTimeZone="Asia/Kolkata"
    >
      <WeekView scrollToHour={8} />
    </CalendarProvider>
  );
}
