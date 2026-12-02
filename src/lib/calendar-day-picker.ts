import { format } from "date-fns";
import type { Labels, Modifiers } from "react-day-picker";

import type { CalendarI18n } from "@/lib/calendar-locale";

/** Text that DayPicker leaves in English when only its date locale is set. */
export function getCalendarDayPickerLabels({
  t,
  locale,
}: CalendarI18n): Partial<Labels> {
  function labelDate(date: Date, modifiers?: Modifiers): string {
    const label = format(date, "PPPP", { locale });
    return modifiers?.today ? t("Today, {date}", { date: label }) : label;
  }

  return {
    labelDayButton: (date, modifiers) => {
      const label = labelDate(date, modifiers);
      return modifiers.selected
        ? t("{date}, selected", { date: label })
        : label;
    },
    labelGridcell: labelDate,
    labelNav: () => t("Navigation bar"),
    labelMonthDropdown: () => t("Choose the Month"),
    labelYearDropdown: () => t("Choose the Year"),
    labelNext: () => t("Go to the Next Month"),
    labelPrevious: () => t("Go to the Previous Month"),
    labelWeekNumber: (number) => t("Week {number}", { number }),
    labelWeekNumberHeader: () => t("Week Number"),
  };
}
