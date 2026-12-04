import "server-only";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "./session";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Admin pages answer 404 to other leadership, so they cannot tell the page exists. */
export async function requireSiteAdmin() {
  const user = await requireUser();
  if (!user.isSiteAdmin) notFound();
  return user;
}
