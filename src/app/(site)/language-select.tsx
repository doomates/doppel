"use client";

import * as React from "react";

import { useCalendarI18n } from "@/components/calendar-i18n";
import { setSiteLanguage } from "./set-site-language";

export function LanguageSelect() {
  const { language, t } = useCalendarI18n();
  const [pending, startTransition] = React.useTransition();

  return (
    <select
      aria-label={t("Language")}
      className="h-8 max-w-26 rounded-md border border-input bg-background px-1.5 text-xs"
      value={language}
      disabled={pending}
      onChange={(event) => {
        const next = event.currentTarget.value;
        startTransition(() => setSiteLanguage(next));
      }}
    >
      <option value="en-US" lang="en">
        English
      </option>
      <option value="zh-CN" lang="zh-CN">
        简体中文
      </option>
    </select>
  );
}
