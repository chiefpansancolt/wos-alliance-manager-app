import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { listEvents } from "@/lib/events/queries";
import { getViewing } from "@/lib/viewing";
import { EventsTable } from "./EventsTable";
import { NewEventButton } from "./NewEventButton";

export async function generateMetadata() {
  return { title: await pageTitle("events") };
}

export default async function EventsPage() {
  const t = await getTranslations("events");
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);
  const events = await listEvents(viewing);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={<NewEventButton hasFarmAlliance={hasFarmAlliance} />}
      />
      {events.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">{t("emptyTitle")}</p>
          <p className="mt-1 text-muted">{t("emptyBody")}</p>
        </Panel>
      ) : (
        <EventsTable rows={events} />
      )}
    </div>
  );
}
