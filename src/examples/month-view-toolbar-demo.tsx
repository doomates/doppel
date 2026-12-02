"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { CalendarProvider, useCalendar } from "@/components/calendar-provider";
import { MonthView } from "@/components/month-view";
import { Button } from "@/components/ui/button";
import { createSampleEvents } from "@/lib/sample-events";

export function MonthViewToolbarDemo() {
  const { locale } = useCalendarI18n();
  // The provider reads its initial events once, so create them once
  const [initialEvents] = React.useState(() =>
    createSampleEvents(new Date(), undefined, locale),
  );

  return (
    <CalendarProvider defaultView="month" defaultEvents={initialEvents}>
      <div className="flex h-[600px] flex-col">
        <Toolbar />
        <div className="min-h-0 flex-1">
          <MonthView />
        </div>
      </div>
    </CalendarProvider>
  );
}

/** In month view, previous and next move a month */
function Toolbar() {
  const { t } = useCalendarI18n();
  const { monthName, year, goToToday, goToPrev, goToNext } = useCalendar();

  return (
    <header className="flex h-12 shrink-0 items-center gap-1 border-b px-3">
      {/* Follows the month on screen, also while it scrolls */}
      <h2 className="flex-1 truncate text-sm font-semibold">
        {monthName} {year}
      </h2>
      <Button variant="outline" size="sm" onClick={goToToday}>
        {t("Today")}
      </Button>
      <Button variant="ghost" size="icon" className="size-8" onClick={goToPrev}>
        <ChevronLeftIcon />
        <span className="sr-only">{t("Previous month")}</span>
      </Button>
      <Button variant="ghost" size="icon" className="size-8" onClick={goToNext}>
        <ChevronRightIcon />
        <span className="sr-only">{t("Next month")}</span>
      </Button>
    </header>
  );
}
