import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/ui/Button";
import { BackArrowIcon } from "@/app/_shared/ui/icons";
import { pageTitle } from "@/i18n/metadata";
import { getEventWithChiefs } from "@/lib/events/queries";
import { rankSlots } from "@/lib/events/slots";
import { formatTimeOfDay } from "@/lib/events/time";
import { AssignForm } from "./AssignForm";

export async function generateMetadata() {
  return { title: await pageTitle("assign") };
}

export default async function AssignChiefsPage({ params }: { params: Promise<{ id: string }> }) {
  const [t, common, { id }] = await Promise.all([
    getTranslations("events.assign"),
    getTranslations("common"),
    params,
  ]);
  const data = await getEventWithChiefs(id);
  if (!data) notFound();
  const { event, chiefs } = data;

  return (
    <>
      <TextLink
        href={`/events/${event.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm"
      >
        <BackArrowIcon className="size-4" /> {t("back", { name: event.name })}
      </TextLink>
      <PageHeader title={t("title")} description={t("description")} />
      <AssignForm
        eventId={event.id}
        slots={rankSlots(event.slots).map((slot) => ({
          id: slot.id,
          label: common("utcTime", { time: formatTimeOfDay(slot.minutes) }),
        }))}
        chiefs={chiefs}
        showAllianceFilters={event.scope === "both"}
      />
    </>
  );
}
