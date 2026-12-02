import { CalendarI18nProvider } from "@/components/calendar-i18n";
import { SiteDocument } from "../site-document";
import { getSiteMetadata } from "../site-metadata";
import { getSiteLanguage } from "./site-language";

export async function generateMetadata() {
  return getSiteMetadata(await getSiteLanguage());
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language = await getSiteLanguage();
  return (
    <SiteDocument language={language}>
      <CalendarI18nProvider locale={language}>{children}</CalendarI18nProvider>
    </SiteDocument>
  );
}
