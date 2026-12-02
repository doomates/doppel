"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import * as React from "react";

import { Calendar } from "@/components/calendar";
import type {
  DetailedCalendarEvent,
  NewEventRange,
} from "@/components/calendar-types";
import { DEMO_CONFERENCE_PROVIDERS } from "@/lib/conference-providers";
import {
  getDemoCalendars,
  DEMO_CONTACTS,
  getDemoLocationSuggestions,
  DEMO_PRIMARY_CALENDAR_ID,
  getDemoRooms,
  generateMockEvents,
} from "@/lib/mock-events";

/** New events go on the primary calendar, in its color, untitled until they are named */
function createEvent(range: NewEventRange): DetailedCalendarEvent {
  return {
    id: crypto.randomUUID(),
    title: "",
    start: range.start,
    end: range.end,
    calendarId: DEMO_PRIMARY_CALENDAR_ID,
    calendarEmail: DEMO_PRIMARY_CALENDAR_ID,
  };
}

export function SampleDataDemo() {
  const { locale } = useCalendarI18n();
  // The provider reads its initial events once, so create them once
  const [initialEvents] = React.useState(() =>
    generateMockEvents(undefined, locale),
  );

  return (
    <Calendar
      defaultEvents={initialEvents}
      calendars={getDemoCalendars(locale)}
      contacts={DEMO_CONTACTS}
      rooms={getDemoRooms(locale)}
      conferenceProviders={DEMO_CONFERENCE_PROVIDERS}
      locationSuggestions={getDemoLocationSuggestions(locale)}
      createEvent={createEvent}
    />
  );
}
