"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";
import * as React from "react";
import { addDays, format } from "date-fns";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PanelLeftIcon,
  PanelRightIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useCalendar } from "@/components/calendar-provider";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ViewDropdown } from "@/components/view-dropdown";
import { AGENDA_DAYS, getFirstShownDay } from "@/lib/event-utils";

import type { ViewType } from "@/components/calendar-types";

/** What previous and next move by in each view, for their labels */
const PERIOD_NAVIGATION_LABELS: Record<
  ViewType,
  { previous: string; next: string }
> = {
  day: { previous: "Previous day", next: "Next day" },
  week: { previous: "Previous week", next: "Next week" },
  month: { previous: "Previous month", next: "Next month" },
  year: { previous: "Previous year", next: "Next year" },
  agenda: { previous: "Previous {count} days", next: "Next {count} days" },
};

interface CalendarHeaderProps {
  /** Whether the sidebar is open: its toggle's tooltip offers to close or open it */
  sidebarOpen?: boolean;
  /** Opens or closes the sidebar. The sidebar toggle shows only when given */
  onToggleSidebar?: () => void;
  /** Whether the context panel is open. Its toggle hides while it is */
  contextPanelOpen?: boolean;
  /** Opens or closes the context panel. The toggle shows only when given */
  onToggleContextPanel?: () => void;
  /** Shown before the view switcher, e.g. the signed-in user's avatar */
  children?: React.ReactNode;
  /** Show the header actions on narrow layouts as well */
  actionsOnCompact?: boolean;
  className?: string;
}

/**
 * The live demo's header: the sidebar toggle, the month and year with the
 * period on screen, then the view switcher, today, previous and next, and
 * the context panel toggle. Reads the calendar from `useCalendar()`, so it
 * goes inside `CalendarProvider`; the panels are your app's, so their state
 * comes in as props.
 */
export function CalendarHeader({
  sidebarOpen = false,
  onToggleSidebar,
  contextPanelOpen = false,
  onToggleContextPanel,
  children,
  actionsOnCompact = false,
  className,
}: CalendarHeaderProps) {
  const { t } = useCalendarI18n();
  const { monthName, shortMonthName, year } = useCalendar();
  const compactActions = actionsOnCompact && Boolean(children);

  return (
    // Tooltips need a provider with Radix; a closer one (yours) still wins
    <TooltipProvider>
      <header
        className={cn(
          "@container/header bg-background sticky top-0 z-30 shrink-0",
          className,
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center gap-2",
            compactActions &&
              "@max-xl/header:grid @max-xl/header:h-auto @max-xl/header:grid-cols-[minmax(0,1fr)_auto] @max-xl/header:gap-0",
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center gap-1 pl-2 @md/header:gap-2 @xl/header:px-4",
              compactActions && "@max-xl/header:h-14",
            )}
          >
            {onToggleSidebar && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground"
                      onClick={onToggleSidebar}
                    >
                      <PanelLeftIcon />
                      <span className="sr-only">
                        {t("Toggle Calendar Sidebar")}
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {t(sidebarOpen ? "Close sidebar" : "Open sidebar")}{" "}
                    <Kbd className="ml-1">⌘</Kbd> <Kbd>/</Kbd>
                  </TooltipContent>
                </Tooltip>
                <Separator
                  orientation="vertical"
                  className="mr-2 hidden data-[orientation=vertical]:h-4 @md/header:block"
                />
              </>
            )}
            <h1 className="min-w-0 truncate text-sm @xs/header:text-base @xl/header:text-xl">
              {monthName ? (
                <>
                  <span
                    className={cn(
                      "font-extrabold",
                      compactActions
                        ? "@2xl/header:hidden"
                        : "@md/header:hidden",
                    )}
                  >
                    {t("{month} {year}", { month: shortMonthName, year })}
                  </span>
                  <span
                    className={cn(
                      "hidden font-extrabold",
                      compactActions
                        ? "@2xl/header:inline"
                        : "@md/header:inline",
                    )}
                  >
                    {t("{month} {year}", { month: monthName, year })}
                  </span>
                </>
              ) : (
                <span className="font-extrabold">{t("{year}", { year })}</span>
              )}{" "}
              <CalendarPeriodLabel
                className={cn(
                  "text-muted-foreground hidden text-xs",
                  compactActions ? "@2xl/header:inline" : "@xl/header:inline",
                )}
              />
            </h1>
          </div>
          <div
            className={cn(
              "flex shrink-0 items-center gap-1 pr-2 @md/header:gap-2 @xl/header:px-4",
              compactActions && "@max-xl/header:contents",
            )}
          >
            {children && (
              <div
                className={cn(
                  "items-center gap-1 @xl/header:flex",
                  compactActions ? "flex @max-xl/header:pr-2" : "hidden",
                )}
              >
                {children}
              </div>
            )}
            <div
              className={cn(
                "flex items-center gap-1 @md/header:gap-2",
                compactActions &&
                  "@max-xl/header:col-span-2 @max-xl/header:justify-end @max-xl/header:px-2 @max-xl/header:pb-2",
              )}
            >
              <div
                className={cn(
                  "hidden @xs/header:block",
                  compactActions && "@max-xl/header:mr-auto",
                )}
              >
                <CalendarViewSwitcher />
              </div>
              <CalendarNavigation buttonClassName="size-7 @2xs/header:size-8" />
              {onToggleContextPanel && !contextPanelOpen && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground"
                      onClick={onToggleContextPanel}
                    >
                      <PanelRightIcon />
                      <span className="sr-only">
                        {t("Toggle Navigation Sidebar")}
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {t("Open context panel")} <Kbd className="ml-1">/</Kbd>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
}

interface CalendarPeriodLabelProps {
  className?: string;
}

/**
 * The period on screen, for beside the title: the day ("Thursday, Jun 4"),
 * or the agenda's range. While week numbers are on, day and week view add
 * the week's number ("Week 23"), as Notion Calendar shows it beside the
 * title. Empty in month and year view, where the title already says it.
 */
export function CalendarPeriodLabel({ className }: CalendarPeriodLabelProps) {
  const { view, currentDate, weekNumber, viewSettings } = useCalendar();
  const { t, language, locale } = useCalendarI18n();
  const monthDay = language === "zh-CN" ? "M'月'd'日'" : "MMM d";
  // The day on screen: with weekends hidden, a Saturday's date shows Monday
  const day = getFirstShownDay(currentDate, viewSettings.showWeekends);
  const showWeekNumber =
    viewSettings.showWeekNumbers && (view === "day" || view === "week");

  return (
    <span className={className}>
      {view === "day" &&
        format(
          day,
          language === "zh-CN" ? `${monthDay} EEEE` : `EEEE, ${monthDay}`,
          { locale },
        )}
      {view === "day" && showWeekNumber && " "}
      {showWeekNumber && (
        <span className={cn(view === "day" && "ml-1")}>
          {t("Week {number}", { number: weekNumber })}
        </span>
      )}
      {view === "agenda" &&
        `${format(currentDate, monthDay, { locale })} – ${format(addDays(currentDate, AGENDA_DAYS - 1), monthDay, { locale })}`}
    </span>
  );
}

/**
 * The view dropdown wired to the provider: day, week, month, year or agenda, the
 * number of days, and the weekend, declined event and week number settings
 */
export function CalendarViewSwitcher() {
  const {
    view,
    numberOfDays,
    viewSettings,
    switchView,
    setNumberOfDays,
    toggleWeekends,
    toggleDeclinedEvents,
    toggleWeekNumbers,
  } = useCalendar();

  return (
    <ViewDropdown
      view={view}
      numberOfDays={numberOfDays}
      viewSettings={viewSettings}
      onSwitchView={switchView}
      onSetNumberOfDays={setNumberOfDays}
      onToggleWeekends={toggleWeekends}
      onToggleDeclinedEvents={toggleDeclinedEvents}
      onToggleWeekNumbers={toggleWeekNumbers}
    />
  );
}

interface CalendarNavigationProps {
  /** Classes for the previous and next buttons, e.g. their size */
  buttonClassName?: string;
}

/** Today, then previous and next, labelled with the period they move by */
export function CalendarNavigation({
  buttonClassName,
}: CalendarNavigationProps) {
  const { t } = useCalendarI18n();
  const { view, goToToday, goToPrev, goToNext } = useCalendar();
  const { previous, next } = PERIOD_NAVIGATION_LABELS[view];

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="px-2 @md/header:px-3"
        onClick={goToToday}
      >
        {t("Today")}
      </Button>
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className={cn("text-muted-foreground", buttonClassName)}
          onClick={goToPrev}
        >
          <ChevronLeftIcon className="size-4" />
          <span className="sr-only">{t(previous, { count: AGENDA_DAYS })}</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={cn("text-muted-foreground", buttonClassName)}
          onClick={goToNext}
        >
          <ChevronRightIcon className="size-4" />
          <span className="sr-only">{t(next, { count: AGENDA_DAYS })}</span>
        </Button>
      </div>
    </>
  );
}
