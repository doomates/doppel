import { expect, test } from "@playwright/test";

import {
  calendarEvent,
  calendarHeader,
  detailTitle,
  openCalendar,
} from "./helpers";

test.describe("the first server response", () => {
  test.use({ locale: "zh-CN", javaScriptEnabled: false });

  test("uses the browser language before JavaScript runs", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page).toHaveTitle(/CalendarCN.*开源/);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "zh_CN",
    );
  });

  test("uses the saved language ahead of the browser language", async ({
    context,
    page,
    baseURL,
  }) => {
    await context.addCookies([
      { name: "calendar-locale", value: "en-US", url: baseURL! },
    ]);
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
    await expect(page).toHaveTitle(
      "CalendarCN - Beautiful Open Source Calendar for React",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "en_US",
    );
  });
});

test("changing language keeps event edits and persists the preference", async ({
  context,
  page,
}) => {
  await openCalendar(page);

  const title = "Release readiness 发布就绪";
  await calendarEvent(page, "Architecture Review").click();
  await detailTitle(page).fill(title);
  await detailTitle(page).press("Enter");
  await expect(calendarEvent(page, title)).toBeVisible();

  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("zh-CN");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(
    page.getByRole("button", { name: "今天", exact: true }),
  ).toBeVisible();
  await expect(calendarEvent(page, title)).toBeVisible();
  await expect(page.locator("[data-event-title]")).toHaveValue(title);
  await expect(page.locator("[data-event-title]")).toHaveAttribute(
    "placeholder",
    "标题",
  );
  await page.getByRole("combobox", { name: "语言", exact: true }).blur();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(calendarEvent(page, "架构评审")).toBeVisible();
  await expect(calendarEvent(page, title)).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(calendarEvent(page, title)).toBeVisible();

  await expect
    .poll(
      async () =>
        (await context.cookies()).find(({ name }) => name === "calendar-locale")
          ?.value,
    )
    .toBe("zh-CN");
  await page.reload();
  await expect(
    page.getByRole("combobox", { name: "语言", exact: true }),
  ).toHaveValue("zh-CN");
  await expect(
    page.getByRole("button", { name: "今天", exact: true }),
  ).toBeVisible();
});

test.describe("with Chinese as the preferred language", () => {
  test.use({ locale: "zh-CN" });

  test("the phone toolbar keeps the date and navigation visible when switching languages", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");

    const date = calendarHeader(page);
    const language = page.getByRole("combobox", { name: "语言", exact: true });
    await expect(language).toBeInViewport();
    await expect(
      page.getByRole("button", { name: "下一周", exact: true }),
    ).toBeInViewport();
    expect(
      await date.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);

    await language.selectOption("en-US");
    await expect(
      page.getByRole("combobox", { name: "Language", exact: true }),
    ).toBeInViewport();
    await expect(
      page.getByRole("button", { name: "Next week", exact: true }),
    ).toBeInViewport();
    expect(
      await date.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
  });

  test("finds commands and opens the translated settings dialog", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "今天", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("ControlOrMeta+k");

    const menu = page.getByRole("dialog", { name: "命令菜单" });
    await menu.getByRole("combobox").fill("设置");
    await menu.getByRole("option", { name: /^前往设置/ }).click();

    const settings = page.getByRole("dialog", { name: "设置", exact: true });
    await expect(settings).toBeVisible();
    await settings.getByRole("button", { name: "关闭", exact: true }).click();
    await expect(settings).toHaveCount(0);
  });

  test("finds an IANA time zone by its Chinese city, English city, and ID", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "添加时区", exact: true }).click();

    const picker = page.locator('[data-slot="popover-content"]');
    const search = picker.getByRole("textbox", { name: "时区", exact: true });
    const abidjan = picker.getByRole("option", { name: /阿比让$/ });
    for (const query of ["Africa/Abidjan", "Abidjan", "阿比让"]) {
      await search.fill(query);
      await expect(abidjan).toBeVisible();
    }

    await abidjan.click();
    await expect(
      page.getByRole("button", { name: /阿比让 时区$/ }),
    ).toBeVisible();
  });

  test("keeps documentation in English and localizes standalone examples", async ({
    page,
  }) => {
    await page.goto("/docs");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Introduction",
        exact: true,
      }),
    ).toBeVisible();

    await page.goto("/examples/calendar-app-data-demo");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(
      page.getByRole("button", { name: "今天", exact: true }),
    ).toBeVisible();
  });
});
