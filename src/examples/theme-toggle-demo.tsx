"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";

import { ThemeToggle } from "@/components/theme-toggle";

export function ThemeToggleDemo() {
  const { t } = useCalendarI18n();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      {/* Needs the ThemeProvider from theme-provider.tsx around the app */}
      <ThemeToggle className="size-9 text-foreground" />
      <p className="text-sm text-muted-foreground">
        {t("System, then light, then dark")}
      </p>
    </div>
  );
}
