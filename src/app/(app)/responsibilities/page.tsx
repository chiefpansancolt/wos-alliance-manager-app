import { pageTitle } from "@/i18n/metadata";
import { listLeaders, listResponsibilities } from "@/lib/responsibilities/queries";
import { ResponsibilitiesView } from "./ResponsibilitiesView";

export async function generateMetadata() {
  return { title: await pageTitle("responsibilities") };
}

export default async function ResponsibilitiesPage() {
  const [responsibilities, leaders] = await Promise.all([listResponsibilities(), listLeaders()]);
  return <ResponsibilitiesView responsibilities={responsibilities} leaders={leaders} />;
}
