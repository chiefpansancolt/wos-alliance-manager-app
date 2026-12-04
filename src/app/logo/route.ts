import { prisma } from "@/lib/prisma";

/** Serves the site logo. It is public because the sign-in and setup pages show it too. */
export async function GET() {
  const site = await prisma.site.findUnique({
    where: { id: "site" },
    select: { logo: true, logoType: true },
  });
  if (!site?.logo || !site.logoType) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(site.logo), {
    headers: {
      "Content-Type": site.logoType,
      // The page asks for /logo?v=<version>, so a changed logo is a new URL.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      // An SVG opened directly runs in an empty sandbox, so it cannot run scripts.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
