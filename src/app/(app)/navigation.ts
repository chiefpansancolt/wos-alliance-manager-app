interface NavItem {
  label: string;
  href: string;
}

export interface NavGroup {
  heading?: string;
  items: NavItem[];
}

const LEADERSHIP_ITEMS: NavItem[] = [
  { label: "Chiefs", href: "/chiefs" },
  { label: "Events", href: "/events" },
  { label: "Responsibilities", href: "/responsibilities" },
  { label: "Alliances & settings", href: "/settings" },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: "Leadership access", href: "/admin/leadership" },
  { label: "Email", href: "/admin/email" },
];

export function navigationFor(isSiteAdmin: boolean): NavGroup[] {
  const groups: NavGroup[] = [{ items: LEADERSHIP_ITEMS }];
  if (isSiteAdmin) groups.push({ heading: "ADMIN ONLY", items: ADMIN_ITEMS });
  return groups;
}
