import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSetupProgress } from "@/lib/setup/state";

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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const inSetup = pathname === "/setup" || pathname.startsWith("/setup/");
  const setupComplete = await isSetupComplete();

  if (!setupComplete && !inSetup) {
    return noIndex(NextResponse.redirect(new URL("/setup", request.url)));
  }
  if (setupComplete && inSetup) {
    return noIndex(NextResponse.redirect(new URL("/", request.url)));
  }
  return noIndex(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api|robots.txt).*)"],
};
