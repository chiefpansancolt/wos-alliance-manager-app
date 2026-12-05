"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Brand } from "@/app/_shared/Brand";
import { SideSheet } from "@/app/_shared/ui/Dialog";
import { MenuIcon } from "@/app/_shared/ui/icons";
import { signOut } from "@/app/login/actions";
import type { Viewing } from "@/lib/viewing";
import type { NavGroup } from "./navigation";
import { ViewingSwitch } from "./ViewingSwitch";

interface ShellUser {
  displayName: string;
  rank: string;
  isSiteAdmin: boolean;
}

interface AppShellProps {
  user: ShellUser;
  groups: NavGroup[];
  viewing: Viewing;
  showViewing: boolean;
  logoVersion: number | null;
  children: React.ReactNode;
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const NAV_LINK =
  "flex min-h-11 w-full items-center rounded-md px-3 text-start text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Idle sidebar text. It is kept apart from NAV_LINK so a link can set its own color without a clash. */
const NAV_IDLE = "text-navy-fg hover:bg-accent/10";

function SidebarContent({
  user,
  groups,
  viewing,
  showViewing,
  logoVersion,
  onNavigate,
}: Omit<AppShellProps, "children"> & { onNavigate?: () => void }) {
  const t = useTranslations("shell");
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-full flex-col gap-6 bg-navy p-5 text-navy-fg">
      <Brand logoVersion={logoVersion} />
      {showViewing && <ViewingSwitch viewing={viewing} />}
      <nav aria-label={t("mainNavigation")} className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.isAdminOnly ? "admin" : "main"} className="flex flex-col gap-1">
            {group.isAdminOnly && (
              <span className="px-3 pb-1 text-xs font-semibold text-navy-muted">
                {t("adminOnlyHeading")}
              </span>
            )}
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={clsx(
                  NAV_LINK,
                  isActive(item.href) ? "bg-accent font-semibold text-accent-ink" : NAV_IDLE,
                )}
              >
                {t(`nav.${item.id}`)}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-2 border-t border-navy-line pt-4">
        <Link
          href="/account"
          onClick={onNavigate}
          className={clsx(NAV_LINK, NAV_IDLE, "min-h-13 gap-3 px-2 py-1.5")}
        >
          <span
            aria-hidden="true"
            className="flex size-9 flex-none items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-ink"
          >
            {initialsOf(user.displayName)}
          </span>
          <span className="flex min-w-0 flex-col leading-snug">
            <strong className="truncate text-sm">{user.displayName}</strong>
            <span className="text-xs text-navy-muted">
              {user.rank}
              {user.isSiteAdmin ? ` · ${t("siteAdmin")}` : ""}
            </span>
            <span className="sr-only">{t("accountSettings")}</span>
          </span>
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className={clsx(NAV_LINK, "cursor-pointer text-[13px] text-accent hover:bg-accent/10")}
          >
            {t("signOut")}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AppShell({ children, ...sidebarProps }: AppShellProps) {
  const t = useTranslations("shell");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-fg focus:outline-2 focus:outline-primary"
      >
        {t("skipToContent")}
      </a>
      <aside className="sticky top-0 hidden h-dvh w-62 flex-none overflow-y-auto md:block">
        <SidebarContent {...sidebarProps} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between bg-navy px-4 py-2 md:hidden">
          <Brand logoVersion={sidebarProps.logoVersion} />
          <button
            type="button"
            aria-label={t("openMenu")}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-md text-navy-fg hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <MenuIcon />
          </button>
        </header>
        <SideSheet
          side="start"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          labelledBy="menu-title"
          className="w-62 bg-navy md:hidden"
        >
          <h2 id="menu-title" className="sr-only">
            {t("menu")}
          </h2>
          <SidebarContent {...sidebarProps} onNavigate={() => setMenuOpen(false)} />
        </SideSheet>

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}
