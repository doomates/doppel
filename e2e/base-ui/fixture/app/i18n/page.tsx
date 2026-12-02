"use client"

import { useState } from "react"

import { CalendarApp } from "@/components/calendar-app"
import { CalendarI18nProvider, useCalendarI18n } from "@/components/calendar-i18n"
import { CalendarProvider } from "@/components/calendar-provider"
import { CalendarSettingsDialog } from "@/components/calendar-settings"
import { ThemeProvider } from "@/components/theme-provider"

function StandaloneSettings() {
  const { t } = useCalendarI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        {t("Open settings")}
      </button>
      <CalendarProvider>
        <CalendarSettingsDialog open={open} onOpenChange={setOpen} />
      </CalendarProvider>
    </>
  )
}

export default function CalendarLanguagePage() {
  const [events] = useState(() => [
    {
      id: "language-test-event",
      title: "Planning",
      start: new Date(2026, 5, 4, 9),
      end: new Date(2026, 5, 4, 10),
    },
  ])

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <CalendarApp locale="zh-CN" defaultEvents={events} settingsDialog />
      <div className="fixed bottom-2 left-2 z-50">
        <CalendarI18nProvider locale="zh-CN">
          <StandaloneSettings />
        </CalendarI18nProvider>
      </div>
    </ThemeProvider>
  )
}
