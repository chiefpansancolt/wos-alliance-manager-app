import type { Metadata } from "next";
import { IBM_Plex_Sans, Lilita_One } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Alliance Tracker",
  description: "Self-hosted alliance manager for Whiteout Survival leadership.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = await readPreferences();
  return (
    <html
      lang="en"
      data-theme={theme === "system" ? undefined : theme}
      className={`${plexSans.variable} ${lilita.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
