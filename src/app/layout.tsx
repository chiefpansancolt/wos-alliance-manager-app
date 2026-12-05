import type { Metadata } from "next";
import { IBM_Plex_Sans, Lilita_One } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { directionOf } from "@/i18n/locales";
import { PRODUCT_NAME } from "@/lib/brand";
import { readPreferences } from "@/lib/preferencesServer";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
});

const lilita = Lilita_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-lilita",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: PRODUCT_NAME, description: t("description") };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ theme }, locale] = await Promise.all([readPreferences(), getLocale()]);
  return (
    <html
      lang={locale}
      dir={directionOf(locale)}
      data-theme={theme === "system" ? undefined : theme}
      className={`${plexSans.variable} ${lilita.variable}`}
      suppressHydrationWarning
    >
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
