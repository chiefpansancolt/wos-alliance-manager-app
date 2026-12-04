import { notFound } from "next/navigation";
import { LinkButton, TextLink } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { Panel } from "@/app/_shared/ui/Panel";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { AllianceChip } from "../../chiefs/chips";
import { PARTICIPATION_LABELS, PARTICIPATION_LEVELS, SCOPE_LABELS } from "@/lib/events/labels";
import { getEventWithChiefs } from "@/lib/events/queries";
import { rankSlots, topSlot } from "@/lib/events/slots";
import { formatTimeOfDay } from "@/lib/events/time";
import { setEventStatus } from "../actions";
import { EventStatusChip, ParticipationChip, ScopeChip } from "../chips";
import { Button } from "@/app/_shared/ui/Button";
import { CopyUnassignedButton } from "./CopyUnassignedButton";
import { DeleteEventButton } from "./DeleteEventButton";
import { EditEventButton } from "./EditEventButton";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const data = await getEventWithChiefs((await params).id);
  return { title: `${data?.event.name ?? "Event"} | Alliance Tracker` };
}

const PREVIEW_COUNT = 8;

export default async function EventBreakdownPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getEventWithChiefs(id);
  if (!data) notFound();
  const { event, chiefs } = data;
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");

  const slotLabel = new Map(event.slots.map((slot) => [slot.id, formatTimeOfDay(slot.minutes)]));
  const ranked = rankSlots(event.slots);
  const top = topSlot(event.slots);
  const totalVotes = event.slots.reduce((sum, slot) => sum + (slot.votes ?? 0), 0);
  const assigned = chiefs.filter((chief) => chief.slotId);
  const unassignedNames = chiefs.filter((chief) => !chief.slotId).map((chief) => chief.name);
  const countOf = (level: string) => chiefs.filter((chief) => chief.participation === level).length;

  const stats = [
    { label: "Chiefs assigned", value: `${assigned.length} / ${chiefs.length}` },
    ...PARTICIPATION_LEVELS.map((level) => ({
      label: PARTICIPATION_LABELS[level],
      value: String(countOf(level)),
    })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <TextLink href="/events" className="self-start text-sm">
        &larr; Events
      </TextLink>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] leading-tight font-semibold">{event.name}</h1>
            <ScopeChip scope={event.scope} />
            <EventStatusChip status={event.status} />
          </div>
          <p className="mt-1 max-w-3xl text-muted">
            {SCOPE_LABELS[event.scope]}. Times logged from the in-game vote; chiefs are linked by
            hand. Participation shows how often each chief takes part in this event.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <EditEventButton
            eventId={event.id}
            hasFarmAlliance={hasFarmAlliance}
            initial={{
              name: event.name,
              scope: event.scope,
              slots: event.slots.map((slot) => ({
                id: slot.id,
                time: formatTimeOfDay(slot.minutes),
                votes: slot.votes === null ? "" : String(slot.votes),
              })),
            }}
          />
          <CopyUnassignedButton names={unassignedNames} />
          <LinkButton href={`/events/${event.id}/assign`} variant="primary">
            Assign chiefs
          </LinkButton>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((stat) => (
          <Panel key={stat.label} className="px-4 py-3.5">
            <div className="text-xs font-semibold text-muted">{stat.label}</div>
            <div className="mt-1 text-[26px] font-bold">{stat.value}</div>
          </Panel>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Chiefs by time slot</h2>
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {ranked.map((slot) => {
            const inSlot = assigned.filter((chief) => chief.slotId === slot.id);
            const share = totalVotes > 0 && slot.votes ? (slot.votes / totalVotes) * 100 : 0;
            const shown = inSlot.slice(0, PREVIEW_COUNT);
            const rest = inSlot.slice(PREVIEW_COUNT);
            return (
              <Panel key={slot.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{formatTimeOfDay(slot.minutes)} UTC</h3>
                  {top?.id === slot.id && (
                    <Chip className="border-primary bg-primary text-on-primary">Top time</Chip>
                  )}
                </div>
                {slot.votes !== null && (
                  <div aria-hidden="true" className="h-2.5 rounded-md bg-subtle">
                    <div className="h-full rounded-md bg-primary" style={{ width: `${share}%` }} />
                  </div>
                )}
                <p className="text-[13px] text-muted">
                  {slot.votes !== null && `${slot.votes} in-game votes · `}
                  {inSlot.length} chief{inSlot.length === 1 ? "" : "s"} assigned
                </p>
                {inSlot.length === 0 ? (
                  <p className="text-sm text-muted">No chiefs linked to this time yet.</p>
                ) : (
                  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                    {shown.map((chief) => (
                      <li key={chief.id} className="flex items-center gap-1.5 text-sm">
                        <AllianceChip kind={chief.alliance} />
                        {chief.name}
                      </li>
                    ))}
                  </ul>
                )}
                {rest.length > 0 && (
                  <details className="text-sm">
                    <summary className="min-h-11 cursor-pointer py-3 text-link">
                      + {rest.length} more
                    </summary>
                    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                      {rest.map((chief) => (
                        <li key={chief.id} className="flex items-center gap-1.5">
                          <AllianceChip kind={chief.alliance} />
                          {chief.name}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </Panel>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">All chiefs for this event</h2>
        {chiefs.length === 0 ? (
          <p className="text-muted">
            No chiefs apply to this event yet. Add chiefs to the roster first.
          </p>
        ) : (
          <>
            <Panel className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="bg-subtle">
                    {["Chief", "Alliance", "Assigned time", "Takes part"].map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="border-b-2 border-line px-3 py-2.5 text-left text-xs font-semibold text-muted"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chiefs.map((chief) => (
                    <tr key={chief.id} className="[&:last-child>td]:border-b-0">
                      <td className="border-b border-line px-3 py-3">
                        <TextLink href={`/chiefs/${chief.id}`} className="font-semibold">
                          {chief.name}
                        </TextLink>
                      </td>
                      <td className="border-b border-line px-3 py-3">
                        <AllianceChip kind={chief.alliance} />
                      </td>
                      <td className="border-b border-line px-3 py-3">
                        {chief.slotId ? slotLabel.get(chief.slotId) : "Unassigned"}
                      </td>
                      <td className="border-b border-line px-3 py-3">
                        <ParticipationChip level={chief.participation} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
            <div className="flex flex-col gap-2 md:hidden">
              {chiefs.map((chief) => (
                <Panel
                  key={chief.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3"
                >
                  <div className="flex items-center gap-2">
                    <AllianceChip kind={chief.alliance} />
                    <TextLink href={`/chiefs/${chief.id}`} className="font-semibold">
                      {chief.name}
                    </TextLink>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    {chief.slotId ? slotLabel.get(chief.slotId) : "Unassigned"}
                    <ParticipationChip level={chief.participation} />
                  </div>
                </Panel>
              ))}
            </div>
          </>
        )}
      </section>

      <Panel as="section" className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-base font-semibold">Event settings</h2>
          <p className="text-sm text-muted">
            {event.status === "upcoming"
              ? "Mark the event as past once it has happened."
              : "This event is marked as past."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={setEventStatus}>
            <input type="hidden" name="id" value={event.id} />
            <input
              type="hidden"
              name="status"
              value={event.status === "upcoming" ? "past" : "upcoming"}
            />
            <Button type="submit">
              {event.status === "upcoming" ? "Mark as past" : "Reopen event"}
            </Button>
          </form>
          <DeleteEventButton eventId={event.id} name={event.name} />
        </div>
      </Panel>
    </div>
  );
}
