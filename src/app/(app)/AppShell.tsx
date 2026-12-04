"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import { Brand } from "@/app/_shared/Brand";
import { signOut } from "@/app/login/actions";
import type { Viewing } from "@/lib/viewing";
import type { NavGroup } from "./navigation";
import { ViewingSwitch } from "./ViewingSwitch";

const SIDEBAR_WIDTH = 248;
const NAVY = "#0e2240";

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

const navLinkSx = {
  minHeight: 44,
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  px: 1.5,
  borderRadius: "6px",
  fontFamily: "inherit",
  fontSize: 14,
  color: "#eaf3ff",
  "&:hover": { bgcolor: "rgba(124,196,255,0.12)" },
} as const;

const activeNavLinkSx = {
  ...navLinkSx,
  bgcolor: "#7cc4ff",
  color: "#0b1b33",
  fontWeight: 600,
  "&:hover": { bgcolor: "#7cc4ff" },
} as const;

function SidebarContent({
  user,
  groups,
  viewing,
  showViewing,
  onNavigate,
}: Omit<AppShellProps, "children"> & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Box
      sx={{
        bgcolor: NAVY,
        color: "#eaf3ff",
        p: 2.5,
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Brand />
      {showViewing && <ViewingSwitch viewing={viewing} />}
      <Box
        component="nav"
        aria-label="Main"
        sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
      >
        {groups.map((group) => (
          <Box
            key={group.heading ?? "main"}
            sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
          >
            {group.heading && (
              <Box
                component="span"
                sx={{ fontSize: 12, fontWeight: 600, color: "#9fb6d3", px: 1.5, pb: 0.5 }}
              >
                {group.heading}
              </Box>
            )}
            {group.items.map((item) => (
              <ButtonBase
                key={item.href}
                component={Link}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive(item.href) ? "page" : undefined}
                sx={isActive(item.href) ? activeNavLinkSx : navLinkSx}
              >
                {item.label}
              </ButtonBase>
            ))}
          </Box>
        ))}
      </Box>
      <Box
        sx={{
          mt: "auto",
          borderTop: "1px solid #244268",
          pt: 2,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <ButtonBase
          component={Link}
          href="/account"
          onClick={onNavigate}
          aria-label="Account settings"
          sx={{ ...navLinkSx, gap: 1.25, minHeight: 52, py: 0.75, px: 1 }}
        >
          <Box
            aria-hidden
            sx={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              bgcolor: "#7cc4ff",
              color: "#0b1b33",
              fontWeight: 600,
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: "none",
            }}
          >
            {initialsOf(user.displayName)}
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              lineHeight: 1.3,
              textAlign: "left",
              minWidth: 0,
            }}
          >
            <Box
              component="strong"
              sx={{ fontSize: 14, overflow: "hidden", textOverflow: "ellipsis" }}
            >
              {user.displayName}
            </Box>
            <Box component="span" sx={{ fontSize: 12, color: "#9fb6d3" }}>
              {user.rank}
              {user.isSiteAdmin ? " · Site admin" : ""}
            </Box>
          </Box>
        </ButtonBase>
        <form action={signOut}>
          <ButtonBase
            type="submit"
            sx={{ ...navLinkSx, minHeight: 44, color: "#7cc4ff", fontSize: 13, width: "100%" }}
          >
            Sign out
          </ButtonBase>
        </form>
      </Box>
    </Box>
  );
}

export function AppShell({ children, ...sidebarProps }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component="aside"
        sx={{
          display: { xs: "none", md: "block" },
          width: SIDEBAR_WIDTH,
          flex: "none",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
        }}
      >
        <SidebarContent {...sidebarProps} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Box
          component="header"
          sx={{
            display: { xs: "flex", md: "none" },
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: NAVY,
            px: 2,
            py: 1,
          }}
        >
          <Brand />
          <IconButton
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            sx={{ color: "#eaf3ff", width: 44, height: 44 }}
          >
            <MenuIcon />
          </IconButton>
        </Box>
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          sx={{ display: { md: "none" } }}
          slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH, bgcolor: NAVY } } }}
        >
          <SidebarContent {...sidebarProps} onNavigate={() => setDrawerOpen(false)} />
        </Drawer>

        <Box component="main" sx={{ p: { xs: 2, sm: 3.5 }, flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
