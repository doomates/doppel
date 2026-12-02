"use client";

import Link from "next/link";
import { BookOpen, Github } from "lucide-react";

import { useCalendarI18n } from "@/components/calendar-i18n";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Where the GitHub button goes */
const REPOSITORY_URL = "https://github.com/vmnog/calendarcn";

/**
 * The demo's docs and GitHub buttons, in the calendar sidebar's footer
 * before the theme toggle.
 */
export function DemoSidebarLinks() {
  const { t } = useCalendarI18n();
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-sidebar-foreground"
            asChild
          >
            <Link href="/docs">
              <BookOpen className="size-4" />
              <span className="sr-only">{t("Documentation")}</span>
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("Go to docs")}</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-sidebar-foreground"
            asChild
          >
            <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
              <Github className="size-4" />
              <span className="sr-only">{t("GitHub repository")}</span>
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("Go to repo")}</TooltipContent>
      </Tooltip>
    </>
  );
}
