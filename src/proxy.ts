import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getSetupProgress } from "@/lib/setup/state";

const PUBLIC_PREFIXES = ["/invite/", "/reset-password/"];

function noIndex(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

async function isSetupComplete(): Promise<boolean> {
  try {
    return (await getSetupProgress()) === "complete";
  } catch {
    return false;
  }
}

function redirectTo(request: NextRequest, path: string): NextResponse {
  return noIndex(NextResponse.redirect(new URL(path, request.url)));
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const inSetup = pathname === "/setup" || pathname.startsWith("/setup/");

  if (!(await isSetupComplete())) {
    return inSetup ? noIndex(NextResponse.next()) : redirectTo(request, "/setup");
  }
  if (inSetup) return redirectTo(request, "/");

  const isPublic =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
  const user = await getCurrentUser();

  if (!user && !isPublic) {
    return redirectTo(request, `/login?next=${encodeURIComponent(pathname + search)}`);
  }
  if (user && pathname === "/login") return redirectTo(request, "/");

  return noIndex(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|api|robots.txt|logo).*)"],
};
