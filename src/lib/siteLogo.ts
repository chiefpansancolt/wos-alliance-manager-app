import "server-only";
import { prisma } from "@/lib/prisma";

/** A number that changes with the logo, or null when the site uses the default mark. */
export async function getLogoVersion(): Promise<number | null> {
  try {
    const site = await prisma.site.findUnique({
      where: { id: "site" },
      select: { logoType: true, logoUpdatedAt: true },
    });
    return site?.logoType && site.logoUpdatedAt ? site.logoUpdatedAt.getTime() : null;
  } catch {
    return null;
  }
}
