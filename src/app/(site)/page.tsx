"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { CalendarApp } from "@/components/calendar-app";
import { useCalendarI18n } from "@/components/calendar-i18n";
import {
  CalendarEventLocalizerContext,
  type CalendarEventLocalizer,
} from "@/components/calendar-provider";
import type {
  CalendarAccountHelpers,
  CalendarEvent,
  DetailedCalendarEvent,
  NewEventRange,
  ViewSettings,
} from "@/components/week-view-types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CalendarLanguage } from "@/lib/calendar-locale";
import {
  DEMO_CALENDARS,
  DEMO_CONTACTS,
  DEMO_PRIMARY_CALENDAR_ID,
  generateContactEvents,
  generateMockEvents,
  getDemoCalendars,
  getDemoLocationSuggestions,
  getDemoRooms,
} from "@/lib/mock-events";
import { DEMO_CONFERENCE_PROVIDERS } from "../demo-conference-providers";
import { DemoSidebarLinks } from "../demo-sidebar-links";
import { LanguageSelect } from "./language-select";

/** Name of the file the command menu's .ics export downloads */
const ICS_EXPORT_FILE_NAME = "calendarcn.ics";

/** Calendar name written into the exported .ics */
const ICS_CALENDAR_NAME = "CalendarCN";

/** Display preferences the demo starts with (week numbers shown) */
const DEMO_VIEW_SETTINGS: ViewSettings = {
  showWeekends: true,
  showDeclinedEvents: true,
  showWeekNumbers: true,
};

/** Where "Support & feedback" goes: a new issue on GitHub */
const SUPPORT_URL = "https://github.com/vmnog/calendarcn/issues/new";

/** Where "About CalendarCN" goes: the docs */
const ABOUT_PATH = "/docs";

/** "Support & feedback": a new GitHub issue, in a new tab */
function openSupport() {
  window.open(SUPPORT_URL, "_blank", "noopener,noreferrer");
}

/** "Add calendar account": the demo has no accounts, so it adds an .ics file as a calendar */
function addCalendarAccount({ importIcsCalendar }: CalendarAccountHelpers) {
  importIcsCalendar();
}

/** Reminders of a new timed event: the primary calendar's own */
const NEW_EVENT_REMINDERS = DEMO_CALENDARS.find(
  (calendar) => calendar.id === DEMO_PRIMARY_CALENDAR_ID,
)?.defaultReminders;

/**
 * A new event, as Notion Calendar starts one: untitled, on the primary
 * calendar and in its color. A timed one is busy, with the calendar's
 * reminders; an all-day one is free, with none.
 */
function createDemoEvent(range: NewEventRange): DetailedCalendarEvent {
  return {
    id: crypto.randomUUID(),
    title: "",
    start: range.start,
    end: range.end,
    calendarId: DEMO_PRIMARY_CALENDAR_ID,
    calendarEmail: DEMO_PRIMARY_CALENDAR_ID,
    ...(range.isAllDay
      ? { isAllDay: true, status: "free" }
      : { reminders: NEW_EVENT_REMINDERS }),
  };
}

/** Replaces authored sample text field by field, leaving calendar edits intact. */
function localizeDemoEvent<TEvent extends DetailedCalendarEvent>(
  event: TEvent,
  oldSample: DetailedCalendarEvent,
  newSample: DetailedCalendarEvent,
): TEvent {
  const title = event.title === oldSample.title ? newSample.title : event.title;
  const description =
    event.description === oldSample.description
      ? newSample.description
      : event.description;
  const location =
    event.location === oldSample.location ? newSample.location : event.location;
  const rooms = event.rooms?.map((room) => {
    const oldRoom = oldSample.rooms?.find(({ id }) => id === room.id);
    const newRoom = newSample.rooms?.find(({ id }) => id === room.id);
    if (!oldRoom || !newRoom) return room;
    const name = room.name === oldRoom.name ? newRoom.name : room.name;
    const location =
      room.location === oldRoom.location ? newRoom.location : room.location;
    return name === room.name && location === room.location
      ? room
      : { ...room, name, location };
  });
  if (
    title === event.title &&
    description === event.description &&
    location === event.location &&
    rooms?.every((room, i) => room === event.rooms?.[i]) !== false
  ) {
    return event;
  }
  return { ...event, title, description, location, rooms };
}

/** The calendar and its undo history use the same objects in each language. */
function createDemoEventLocalizer(sampleDate: Date): CalendarEventLocalizer {
  const samples = new Map<
    CalendarLanguage,
    Map<string, DetailedCalendarEvent>
  >();
  const copies = new WeakMap<
    CalendarEvent,
    Partial<Record<CalendarLanguage, CalendarEvent>>
  >();
  const sample = (language: CalendarLanguage, id: string) => {
    let events = samples.get(language);
    if (!events) {
      events = new Map(
        generateMockEvents(sampleDate, language).map((event) => [
          event.id,
          event,
        ]),
      );
      samples.set(language, events);
    }
    return events.get(id);
  };

  return <TEvent extends CalendarEvent>(
    event: TEvent,
    previous: CalendarLanguage,
    next: CalendarLanguage,
  ): TEvent => {
    if (previous === next) return event;
    const cached = copies.get(event)?.[next];
    if (cached) return cached as TEvent;

    const oldSample = sample(previous, event.id);
    const newSample = sample(next, event.id);
    if (!oldSample || !newSample) return event;

    const translated = localizeDemoEvent(event, oldSample, newSample);
    const variants = { [previous]: event, [next]: translated };
    copies.set(event, variants);
    copies.set(translated, variants);
    return translated;
  };
}

/**
 * The live demo: the Calendar App block with the sample data, the
 * conferencing services with their logos, and the demo's own avatar and
 * docs and GitHub links.
 */
export default function Page() {
  const router = useRouter();
  const { language } = useCalendarI18n();
  // All sample data uses the same reference day throughout this visit.
  const [sampleDate] = React.useState(() => new Date());
  const [localizeEvent] = React.useState(() =>
    createDemoEventLocalizer(sampleDate),
  );
  const [calendar, setCalendar] = React.useState(() => ({
    language,
    events: generateMockEvents(sampleDate, language),
  }));
  if (calendar.language !== language) {
    setCalendar({
      language,
      events: calendar.events.map((event) =>
        localizeEvent(event, calendar.language, language),
      ),
    });
  }
  const handleEventsChange = React.useCallback(
    (events: DetailedCalendarEvent[]) => setCalendar({ events, language }),
    [language],
  );
  // The sample teammates' weeks, drawn by "Meet with..." and "Show teammate
  // calendar..."; an app would load them (free/busy) when someone is added
  const contactEvents = React.useMemo(
    () => generateContactEvents(sampleDate, language),
    [sampleDate, language],
  );
  const calendars = React.useMemo(() => getDemoCalendars(language), [language]);
  const rooms = React.useMemo(() => getDemoRooms(language), [language]);
  const locationSuggestions = React.useMemo(
    () => getDemoLocationSuggestions(language),
    [language],
  );

  return (
    <CalendarEventLocalizerContext.Provider value={localizeEvent}>
      <CalendarApp
        events={calendar.events}
        onEventsChange={handleEventsChange}
        defaultViewSettings={DEMO_VIEW_SETTINGS}
        calendars={calendars}
        contacts={DEMO_CONTACTS}
        contactEvents={contactEvents}
        rooms={rooms}
        conferenceProviders={DEMO_CONFERENCE_PROVIDERS}
        locationSuggestions={locationSuggestions}
        createEvent={createDemoEvent}
        exportFileName={ICS_EXPORT_FILE_NAME}
        exportCalendarName={ICS_CALENDAR_NAME}
        settingsDialog
        onAddCalendarAccount={addCalendarAccount}
        onSupport={openSupport}
        onAbout={() => router.push(ABOUT_PATH)}
        showComingSoon
        sidebarFooterActions={<DemoSidebarLinks />}
        headerActionsOnCompact
        headerActions={
          <>
            <LanguageSelect />
            <Avatar className="hidden size-7 @xl/header:inline-flex">
              <AvatarImage
                src="https://github.com/vmnog.png"
                alt="Victor Nogueira"
              />
              <AvatarFallback>VN</AvatarFallback>
            </Avatar>
          </>
        }
      />
    </CalendarEventLocalizerContext.Provider>
  );
}
