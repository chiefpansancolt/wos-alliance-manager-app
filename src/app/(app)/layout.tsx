import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/guards";
import { getLogoVersion } from "@/lib/siteLogo";
import { getViewing } from "@/lib/viewing";
import { AppShell } from "./AppShell";
import { navigationFor } from "./navigation";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const farmAlliance = await prisma.alliance.findUnique({ where: { kind: "farm" } });
  const hasFarmAlliance = farmAlliance !== null;

  return (
    <AppShell
      user={{ displayName: user.displayName, rank: user.rank, isSiteAdmin: user.isSiteAdmin }}
      groups={navigationFor(user.isSiteAdmin)}
      viewing={await getViewing(hasFarmAlliance)}
      showViewing={hasFarmAlliance}
      logoVersion={await getLogoVersion()}
    >
      {children}
    </AppShell>
  );
}
