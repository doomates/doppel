"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import * as React from "react";

import { Calendar } from "@/components/calendar";
import { createSampleEvents } from "@/lib/sample-events";

export function CalendarDemo() {
  const { locale } = useCalendarI18n();
  // The provider reads its initial events once, so create them once
  const [initialEvents] = React.useState(() =>
    createSampleEvents(new Date(), undefined, locale),
  );

  return <Calendar defaultEvents={initialEvents} />;
}
