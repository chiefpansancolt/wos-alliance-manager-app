import Link from "next/link";
import clsx from "clsx";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Panel } from "@/app/_shared/ui/Panel";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { listEvents } from "@/lib/events/queries";
import type { EventStatusValue } from "@/lib/events/labels";
import { getViewing } from "@/lib/viewing";
import { EventsTable } from "./EventsTable";
import { NewEventButton } from "./NewEventButton";

export const metadata = { title: "Events | Alliance Tracker" };

const TABS: { label: string; status: EventStatusValue | null; href: string }[] = [
  { label: "All", status: null, href: "/events" },
  { label: "Upcoming", status: "upcoming", href: "/events?status=upcoming" },
  { label: "Past", status: "past", href: "/events?status=past" },
];

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: statusParam } = await searchParams;
  const status = statusParam === "upcoming" || statusParam === "past" ? statusParam : null;
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);
  const events = await listEvents(status, viewing);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Events"
        description="Add events ad hoc, log the top times from the game, then link chiefs to the time they picked. Times are 24-hour UTC."
        actions={<NewEventButton hasFarmAlliance={hasFarmAlliance} />}
      />
      <nav aria-label="Event status" className="flex flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const selected = tab.status === status;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={selected ? "page" : undefined}
              className={clsx(
                "flex min-h-11 items-center rounded-md border px-3.5 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                selected
                  ? "border-fg bg-fg font-medium text-surface"
                  : "border-line bg-surface text-fg hover:bg-subtle",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      {events.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">{status ? `No ${status} events.` : "No events yet."}</p>
          <p className="mt-1 text-muted">
            {status
              ? "Try another filter, or add a new event."
              : "Add your first event, then log the times from the in-game vote."}
          </p>
        </Panel>
      ) : (
        <EventsTable rows={events} />
      )}
    </div>
  );
}
