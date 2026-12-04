import { notFound } from "next/navigation";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/ui/Button";
import { getEventWithChiefs } from "@/lib/events/queries";
import { rankSlots } from "@/lib/events/slots";
import { formatTimeOfDay } from "@/lib/events/time";
import { AssignForm } from "./AssignForm";

export const metadata = { title: "Assign chiefs | Alliance Tracker" };

export default async function AssignChiefsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getEventWithChiefs(id);
  if (!data) notFound();
  const { event, chiefs } = data;

  return (
    <>
      <TextLink href={`/events/${event.id}`} className="mb-4 inline-block text-sm">
        &larr; {event.name} breakdown
      </TextLink>
      <PageHeader
        title="Assign chiefs to times"
        description="Link each chief to the time slot they picked in the game. Set how often they take part in this event on a regular basis."
      />
      <AssignForm
        eventId={event.id}
        slots={rankSlots(event.slots).map((slot) => ({
          id: slot.id,
          label: `${formatTimeOfDay(slot.minutes)} UTC`,
        }))}
        chiefs={chiefs}
        showAllianceFilters={event.scope === "both"}
      />
    </>
  );
}
