import { PageHeader } from "@/app/_shared/PageHeader";
import { Panel } from "@/app/_shared/ui/Panel";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { listEvents } from "@/lib/events/queries";
import { getViewing } from "@/lib/viewing";
import { EventsTable } from "./EventsTable";
import { NewEventButton } from "./NewEventButton";

export const metadata = { title: "Events | Alliance Tracker" };

export default async function EventsPage() {
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);
  const events = await listEvents(viewing);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Events"
        description="The events your alliance runs and the times members can attend them. Log the top times from the game, then link chiefs to the time that works for them. Times are 24-hour UTC."
        actions={<NewEventButton hasFarmAlliance={hasFarmAlliance} />}
      />
      {events.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">No events yet.</p>
          <p className="mt-1 text-muted">
            Add your first event, then log the times from the in-game vote.
          </p>
        </Panel>
      ) : (
        <EventsTable rows={events} />
      )}
    </div>
  );
}
