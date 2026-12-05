import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/ui/Button";
import { BackArrowIcon } from "@/app/_shared/ui/icons";
import { pageTitle } from "@/i18n/metadata";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { requireUser } from "@/lib/auth/guards";
import { getViewing } from "@/lib/viewing";
import { ImportForm } from "./ImportForm";

export async function generateMetadata() {
  return { title: await pageTitle("importChiefs") };
}

export default async function ImportChiefsPage() {
  await requireUser();
  const [t, pages] = await Promise.all([
    getTranslations("chiefs.import"),
    getTranslations("chiefs.pages"),
  ]);
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <TextLink href="/chiefs" className="mb-4 inline-flex items-center gap-1.5 text-sm">
        <BackArrowIcon className="size-4" /> {pages("backToChiefs")}
      </TextLink>
      <ImportForm
        hasFarmAlliance={hasFarmAlliance}
        defaultAlliance={viewing === "farm" ? "farm" : "main"}
      />
    </>
  );
}
