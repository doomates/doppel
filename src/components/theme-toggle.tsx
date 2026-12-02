"use client";

import { useCalendarI18n } from "@/components/calendar-i18n";
import * as React from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ThemeToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

export const ThemeToggle = React.forwardRef<
  HTMLButtonElement,
  ThemeToggleProps
>(({ className, ...props }, ref) => {
  const { t } = useCalendarI18n();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cycleTheme = () => {
    if (theme === "system") {
      setTheme("light");
      return;
    }
    if (theme === "light") {
      setTheme("dark");
      return;
    }
    setTheme("system");
  };

  const getIcon = () => {
    if (theme === "light") {
      return <SunIcon className="size-4" />;
    }
    if (theme === "dark") {
      return <MoonIcon className="size-4" />;
    }
    return <MonitorIcon className="size-4" />;
  };

  if (!mounted) {
    return (
      <Button
        ref={ref}
        variant="ghost"
        size="icon"
        {...props}
        className={cn("size-7 text-muted-foreground", className)}
      >
        <MonitorIcon className="size-4" />
        <span className="sr-only">{t("Toggle theme")}</span>
      </Button>
    );
  }

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      {...props}
      className={cn("size-7 text-muted-foreground", className)}
      onClick={cycleTheme}
    >
      {getIcon()}
      <span className="sr-only">{t("Toggle theme")}</span>
    </Button>
  );
});

ThemeToggle.displayName = "ThemeToggle";
