import { expect, test } from "@playwright/test";

import { calendarEvent, FROZEN_NOW } from "../helpers";

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FROZEN_NOW);
  await page.goto("/i18n");
});

test("an explicit CalendarApp locale reaches the toolbar and its settings portal", async ({
  page,
}) => {
  await expect(page.locator('[data-slot="sidebar-wrapper"]')).toHaveAttribute(
    "lang",
    "zh-CN",
  );
  await expect(
    page.getByRole("button", { name: "今天", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("ControlOrMeta+k");
  const menu = page.getByRole("dialog", { name: "命令菜单" });
  await expect(menu).toHaveAttribute("lang", "zh-CN");
  await menu.getByRole("combobox").fill("设置");
  await menu.getByRole("option", { name: /^前往设置/ }).click();
  const settings = page.getByRole("dialog", { name: "设置", exact: true });
  await expect(settings).toHaveAttribute("lang", "zh-CN");
  await expect(
    settings.getByRole("combobox", { name: "时间格式" }),
  ).toBeVisible();
});

test("an independent language provider also localizes hooks and settings", async ({
  page,
}) => {
  await page.getByRole("button", { name: "打开设置", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "设置", exact: true });
  await expect(settings).toHaveAttribute("lang", "zh-CN");
  await expect(
    settings.getByRole("switch", { name: "周末", exact: true }),
  ).toBeChecked();
});

test("localized date and time displays can be edited and committed in Chinese", async ({
  page,
}) => {
  await calendarEvent(page, "Planning").click();
  const startTime = page.getByRole("combobox", {
    name: "开始时间",
    exact: true,
  });
  await expect(startTime).toHaveValue("上午9:00");
  await startTime.fill("下午3点");
  await startTime.press("Enter");
  await expect(startTime).toHaveValue("下午3:00");

  const startDate = page.getByRole("combobox", {
    name: "开始日期",
    exact: true,
  });
  await expect(startDate).toHaveValue("6月4日 周四");
  await startDate.fill("６月５日");
  await startDate.press("Enter");
  await expect(startDate).toHaveValue("6月5日 周五");
  await expect(calendarEvent(page, "Planning")).toHaveAccessibleName(/6月5日/);
});
