import type { Metadata } from "next";

import {
  createCalendarI18n,
  type CalendarLanguage,
} from "@/lib/calendar-locale";

export function getSiteMetadata(language: CalendarLanguage): Metadata {
  const { t } = createCalendarI18n(language);
  const title = t("CalendarCN - Beautiful Open Source Calendar for React");
  const socialDescription = t(
    "A beautifully crafted calendar component built with shadcn/ui and Tailwind CSS, inspired by Notion Calendar. Week view, dark mode, and more.",
  );
  return {
    title,
    description: t(
      "A beautifully crafted calendar component for React. Built with shadcn/ui and Tailwind CSS, inspired by Notion Calendar. Features week view, dark mode, event colors, and more.",
    ),
    keywords: [
      t("calendar"),
      "react",
      "nextjs",
      "shadcn",
      "tailwind",
      t("open source"),
      "notion calendar",
      t("week view"),
      t("dark mode"),
    ],
    authors: [{ name: "Victor Nogueira", url: "https://vmnog.com" }],
    creator: "Victor Nogueira",
    openGraph: {
      type: "website",
      locale: language.replace("-", "_"),
      url: "https://calendarcn.xyz",
      title,
      description: socialDescription,
      siteName: "CalendarCN",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: socialDescription,
      images: ["/og-image.png"],
      creator: "@mevmnog",
    },
    metadataBase: new URL("https://calendarcn.xyz"),
  };
}
