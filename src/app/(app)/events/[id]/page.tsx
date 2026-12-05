import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LinkButton, TextLink } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { BackArrowIcon } from "@/app/_shared/ui/icons";
import { Panel } from "@/app/_shared/ui/Panel";
import { titleWithProductName } from "@/lib/brand";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { AllianceChip } from "../../chiefs/chips";
import { PARTICIPATION_LEVELS } from "@/lib/events/labels";
import { getEventWithChiefs } from "@/lib/events/queries";
import { rankSlots, topSlot } from "@/lib/events/slots";
import { formatTimeOfDay } from "@/lib/events/time";
import { ParticipationChip, ScopeChip } from "../chips";
import { CopyUnassignedButton } from "./CopyUnassignedButton";
import { DeleteEventButton } from "./DeleteEventButton";
import { EditEventButton } from "./EditEventButton";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const [t, data] = await Promise.all([
    getTranslations("events.detail"),
    getEventWithChiefs((await params).id),
  ]);
  return { title: titleWithProductName(data?.event.name ?? t("fallbackTitle")) };
}

const PREVIEW_COUNT = 8;

export default async function EventBreakdownPage({ params }: { params: Promise<{ id: string }> }) {
  const [t, common, labels, { id }] = await Promise.all([
    getTranslations("events.detail"),
    getTranslations("common"),
    getTranslations("labels"),
    params,
  ]);
  const data = await getEventWithChiefs(id);
  if (!data) notFound();
  const { event, chiefs } = data;
  const deleteText = await getTranslations("events.delete");
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");

  const slotLabel = new Map(event.slots.map((slot) => [slot.id, formatTimeOfDay(slot.minutes)]));
  const ranked = rankSlots(event.slots);
  const top = topSlot(event.slots);
  const totalVotes = event.slots.reduce((sum, slot) => sum + (slot.votes ?? 0), 0);
  const assigned = chiefs.filter((chief) => chief.slotId);
  const unassignedNames = chiefs.filter((chief) => !chief.slotId).map((chief) => chief.name);
  const countOf = (level: string) => chiefs.filter((chief) => chief.participation === level).length;

  const stats = [
    {
      label: (await getTranslations("events.table"))("assigned"),
      value: `${assigned.length} / ${chiefs.length}`,
    },
    ...PARTICIPATION_LEVELS.map((level) => ({
      label: labels(`participation.${level}`),
      value: String(countOf(level)),
    })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <TextLink href="/events" className="inline-flex items-center gap-1.5 self-start text-sm">
        <BackArrowIcon className="size-4" /> {t("back")}
      </TextLink>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] leading-tight font-semibold">{event.name}</h1>
            <ScopeChip scope={event.scope} />
          </div>
          <p className="mt-1 max-w-3xl text-muted">
            {t("description", { scope: labels(`scope.${event.scope}`) })}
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
            {t("assignChiefs")}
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
        <h2 className="text-lg font-semibold">{t("bySlot")}</h2>
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {ranked.map((slot) => {
            const inSlot = assigned.filter((chief) => chief.slotId === slot.id);
            const share = totalVotes > 0 && slot.votes ? (slot.votes / totalVotes) * 100 : 0;
            const shown = inSlot.slice(0, PREVIEW_COUNT);
            const rest = inSlot.slice(PREVIEW_COUNT);
            return (
              <Panel key={slot.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">
                    {common("utcTime", { time: formatTimeOfDay(slot.minutes) })}
                  </h3>
                  {top?.id === slot.id && (
                    <Chip className="border-primary bg-primary text-on-primary">
                      {t("topTime")}
                    </Chip>
                  )}
                </div>
                {slot.votes !== null && (
                  <div aria-hidden="true" className="h-2.5 rounded-md bg-subtle">
                    <div className="h-full rounded-md bg-primary" style={{ width: `${share}%` }} />
                  </div>
                )}
                <p className="text-[13px] text-muted">
                  {[
                    slot.votes !== null ? t("inGameVotes", { votes: slot.votes }) : null,
                    t("chiefsAssigned", { count: inSlot.length, amount: String(inSlot.length) }),
                  ]
                    .filter((part) => part !== null)
                    .join(" · ")}
                </p>
                {inSlot.length === 0 ? (
                  <p className="text-sm text-muted">{t("noneInSlot")}</p>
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
                      {t("more", { count: rest.length })}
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
        <h2 className="text-lg font-semibold">{t("allChiefs")}</h2>
        {chiefs.length === 0 ? (
          <p className="text-muted">{t("noChiefs")}</p>
        ) : (
          <>
            <Panel className="relative hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="bg-subtle">
                    {(["chief", "alliance", "assignedTime", "takesPart"] as const).map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="border-b-2 border-line px-3 py-2.5 text-start text-xs font-semibold text-muted"
                      >
                        {t(`columns.${header}`)}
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
                        {chief.slotId ? slotLabel.get(chief.slotId) : common("unassigned")}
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
                    {chief.slotId ? slotLabel.get(chief.slotId) : common("unassigned")}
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
          <h2 className="text-base font-semibold">{deleteText("sectionTitle")}</h2>
          <p className="text-sm text-muted">{deleteText("sectionBody")}</p>
        </div>
        <DeleteEventButton eventId={event.id} name={event.name} />
      </Panel>
    </div>
  );
}
