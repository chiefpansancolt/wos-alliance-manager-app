import { listLeaders, listResponsibilities } from "@/lib/responsibilities/queries";
import { ResponsibilitiesView } from "./ResponsibilitiesView";

export const metadata = { title: "Responsibilities | Alliance Tracker" };

export default async function ResponsibilitiesPage() {
  const [responsibilities, leaders] = await Promise.all([listResponsibilities(), listLeaders()]);
  return <ResponsibilitiesView responsibilities={responsibilities} leaders={leaders} />;
}
