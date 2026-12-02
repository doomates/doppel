import { expect, test } from "@playwright/test";
import { enGB, enUS, zhCN } from "date-fns/locale";

import { negotiateLanguage } from "@/app/(site)/site-language";
import type { CalendarEvent } from "@/components/calendar-types";
import { formatAvailabilityText } from "@/lib/availability";
import { createCalendarI18n } from "@/lib/calendar-locale";
import { formatDateQueryResult, parseDateQuery } from "@/lib/date-query";
import { describeEventNotice, describeHistoryStep } from "@/lib/event-history";
import {
  formatCellDate,
  formatTime,
  formatTimeRange,
  getEventLabel,
} from "@/lib/event-utils";
import { formatRecurrenceRule } from "@/lib/recurrence";
import {
  formatDateDisplay,
  formatDuration,
  matchEndTimes,
  matchStartTimes,
  parseDateInput,
} from "@/lib/time-input";
import { getTimeZoneOption, searchTimeZones } from "@/lib/time-zones";

const today = new Date(2026, 10, 16);
const start = new Date(2026, 10, 16, 9);
const end = new Date(2026, 10, 16, 10, 30);
const event: CalendarEvent = { id: "event", title: "Team sync", start, end };

test("resolves language tags, keeps custom date-fns locales and substitutes values literally", () => {
  expect(createCalendarI18n("zh_Hans_CN")).toMatchObject({
    language: "zh-CN",
    locale: zhCN,
  });
  expect(createCalendarI18n(enGB)).toMatchObject({
    language: "en-US",
    locale: enGB,
    intlLocale: "en-GB",
  });
  expect(createCalendarI18n("unsupported").locale).toBe(enUS);
  const { t } = createCalendarI18n("zh-CN");
  expect(t("Language")).toBe("语言");
  expect(t("Untranslated {text}", { text: "{text} $&" })).toBe(
    "Untranslated {text} $&",
  );
});

test("understands Chinese date queries and leaves English queries available", () => {
  const options = { today, locale: "zh-CN" };
  expect(parseDateQuery("明天", options)).toEqual(new Date(2026, 10, 17));
  expect(parseDateQuery("下周五", options)).toEqual(new Date(2026, 10, 27));
  expect(parseDateQuery("２周后", options)).toEqual(new Date(2026, 10, 30));
  expect(parseDateQuery("2027年2月28日", options)).toEqual(
    new Date(2027, 1, 28),
  );
  expect(parseDateQuery("２月３０日", options)).toBeNull();
  expect(parseDateQuery("Dec 25", options)).toEqual(new Date(2026, 11, 25));
  expect(
    formatDateQueryResult(new Date(2027, 1, 28), today, "zh-CN"),
  ).toContain("2027年2月28日");
  expect(formatCellDate(today)).toBe("2026-11-16");
});

test("negotiates language ranges without allowing wildcards to override explicit refusals", () => {
  expect(negotiateLanguage("fr-FR, zh;q=0.8, en;q=0.6")).toBe("zh-CN");
  expect(negotiateLanguage("zh-TW, en;q=0.5")).toBe("zh-CN");
  expect(negotiateLanguage("*;q=0.8, zh-CN;q=0, en;q=0.5")).toBe("en-US");
  expect(negotiateLanguage("en;q=0, *;q=1")).toBe("zh-CN");
  expect(negotiateLanguage("en;q=0, *;q=0, zh-CN;q=0.5")).toBe("zh-CN");
  expect(negotiateLanguage("zh;q=1, zh-CN;q=0")).toBe("en-US");
  expect(negotiateLanguage("*;q=0")).toBe("en-US");
});

test("formats and reads local calendar dates, clock times and durations", () => {
  const format = (date: Date) => formatTime(date, 12, zhCN);
  expect(formatTime(start, 12, zhCN)).toBe("上午9:00");
  expect(formatTimeRange(start, end, 12, zhCN)).toBe("上午9:00–10:30");
  expect(matchStartTimes(format(start), start, 12, format)[0].date).toEqual(
    start,
  );
  expect(formatTimeRange(start, end, 24, zhCN)).toBe("09:00–10:30");
  expect(parseDateInput(formatDateDisplay(today, zhCN), today, zhCN)).toEqual(
    today,
  );
  expect(
    matchStartTimes("下午３点半", start, 12, format)[0].date.getHours(),
  ).toBe(15);
  expect(
    matchEndTimes("１小时３０分钟", start, end, 12, format, zhCN)[0].date,
  ).toEqual(end);
  expect(formatDuration(start, end, zhCN)).toMatch(/1\s*小时.*30\s*分钟/);
});

test("localizes notification, spoken event, repeat and scheduling text", () => {
  const notice = describeEventNotice("delete", event, zhCN);
  expect(notice.message).toMatch(/删除/);
  expect(notice.title).toBe(event.title);
  expect(
    describeHistoryStep(
      {
        action: "delete",
        time: 0,
        changes: [{ before: event, after: null, index: 0 }],
      },
      "undo",
      zhCN,
    ),
  ).toMatch(/撤销.*Team sync/);
  expect(getEventLabel({ ...event, title: "" }, 12, zhCN)).toMatch(
    /未命名.*上午/,
  );
  expect(formatRecurrenceRule({ frequency: "weekly" }, start, zhCN)).toMatch(
    /每周.*周一/,
  );
  const availability = formatAvailabilityText([{ id: "open", start, end }], {
    durationMinutes: 30,
    hourCycle: 24,
    locale: "zh-CN",
    now: today,
  });
  expect(availability).toMatch(/30\s*分钟/);
  expect(availability).toContain("09:00");
  expect(availability).not.toContain("Would");
});

test("shows localized time zone names with unchanged IANA IDs and offsets", () => {
  const zone = getTimeZoneOption(start, "Asia/Shanghai", zhCN);
  expect(zone.id).toBe("Asia/Shanghai");
  expect(zone.offsetMinutes).toBe(480);
  expect(zone.name).toContain("中国");
  expect(searchTimeZones([zone], "上海")).toEqual([zone]);
  expect(searchTimeZones([zone], "Shanghai")).toEqual([zone]);
  expect(searchTimeZones([zone], "ＧＭＴ＋８")).toEqual([zone]);
});
