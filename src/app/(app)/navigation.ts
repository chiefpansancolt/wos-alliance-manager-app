type NavItemId =
  "chiefs" | "events" | "responsibilities" | "messages" | "settings" | "leadership" | "email";

interface NavItem {
  id: NavItemId;
  href: string;
}

export interface NavGroup {
  isAdminOnly?: boolean;
  items: NavItem[];
}

const LEADERSHIP_ITEMS: NavItem[] = [
  { id: "chiefs", href: "/chiefs" },
  { id: "events", href: "/events" },
  { id: "responsibilities", href: "/responsibilities" },
  { id: "messages", href: "/messages" },
  { id: "settings", href: "/settings" },
];

const ADMIN_ITEMS: NavItem[] = [
  { id: "leadership", href: "/admin/leadership" },
  { id: "email", href: "/admin/email" },
];

export function navigationFor(isSiteAdmin: boolean): NavGroup[] {
  const groups: NavGroup[] = [{ items: LEADERSHIP_ITEMS }];
  if (isSiteAdmin) groups.push({ isAdminOnly: true, items: ADMIN_ITEMS });
  return groups;
}
