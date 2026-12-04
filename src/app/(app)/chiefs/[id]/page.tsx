import { notFound } from "next/navigation";
import { LinkButton, TextLink } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { requireUser } from "@/lib/auth/guards";
import {
  ACCOUNT_TYPE_LABELS,
  REGION_LABELS,
  STATUS_LABELS,
  formatFurnace,
  formatPower,
} from "@/lib/chiefs/labels";
import { getChief, listChiefNotes } from "@/lib/chiefs/queries";
import { listChiefEvents } from "@/lib/events/queries";
import { isLeaderLevel } from "@/lib/responsibilities/leaders";
import { listResponsibilitiesForChief } from "@/lib/responsibilities/queries";
import { formatTimeOfDay } from "@/lib/events/time";
import { ParticipationChip, ScopeChip } from "../../events/chips";
import { formatUtcTimestamp } from "@/lib/formatDate";
import { readPreferences } from "@/lib/preferencesServer";
import { AllianceChip, RLevelChip, StatusChip } from "../chips";
import { ChiefResponsibilities } from "../ChiefResponsibilities";
import { NotesSection, type NoteView } from "../NotesSection";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const chief = await getChief((await params).id);
  return { title: `${chief?.name ?? "Chief"} | Alliance Tracker` };
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div className="mt-0.5 text-base font-semibold">{value}</div>
    </div>
  );
}

export default async function ChiefProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user, chief] = await Promise.all([requireUser(), getChief(id)]);
  if (!chief) notFound();

  const { dateFormat, numberFormat } = await readPreferences();
  const eventAssignments = await listChiefEvents(chief.id);
  const isLeader = isLeaderLevel(chief.rLevel);
  const responsibilities = isLeader ? await listResponsibilitiesForChief(chief.id) : [];

  const notes: NoteView[] = (await listChiefNotes(chief.id)).map((note) => ({
    id: note.id,
    text: note.text,
    when: formatUtcTimestamp(note.createdAt, dateFormat),
    authorName: note.author?.displayName ?? "Former leader",
    authorRank: note.author?.rank ?? null,
    canEdit: user.isSiteAdmin || note.authorId === user.id,
  }));

  return (
    <div className="flex flex-col gap-5">
      <TextLink href="/chiefs" className="self-start text-sm">
        &larr; Chiefs
      </TextLink>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[26px] leading-tight font-semibold">{chief.name}</h1>
          <AllianceChip kind={chief.alliance} />
          <RLevelChip level={chief.rLevel} />
          <StatusChip status={chief.status} />
        </div>
        <LinkButton href={`/chiefs/${chief.id}/edit`}>Edit chief</LinkButton>
      </div>

      <Panel as="section" className="p-5">
        <h2 className="mb-3.5 text-lg font-semibold">Profile</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <ProfileField label="Chief ID" value={chief.gameId} />
          <ProfileField label="R level" value={chief.rLevel} />
          <ProfileField label="Furnace" value={formatFurnace(chief.furnaceLevel)} />
          <ProfileField label="Power" value={formatPower(chief.power, numberFormat)} />
          <ProfileField label="Region" value={REGION_LABELS[chief.region]} />
          <ProfileField
            label="Alliance"
            value={chief.alliance === "main" ? "Main alliance" : "Farm alliance"}
          />
          <ProfileField label="Account type" value={ACCOUNT_TYPE_LABELS[chief.accountType]} />
          <ProfileField label="Status" value={STATUS_LABELS[chief.status]} />
        </div>
        {chief.accountType === "main" && chief.farmAccounts.length > 0 && (
          <div className="mt-4 border-t border-line pt-3.5">
            <div className="text-xs font-semibold text-muted">LINKED FARM ACCOUNTS</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {chief.farmAccounts.map((farm) => (
                <LinkButton key={farm.id} href={`/chiefs/${farm.id}`}>
                  {farm.name}
                </LinkButton>
              ))}
            </div>
          </div>
        )}
        {chief.accountType === "farm" && (
          <div className="mt-4 border-t border-line pt-3.5">
            <div className="text-xs font-semibold text-muted">MAIN ACCOUNT</div>
            <div className="mt-2">
              {chief.mainChief ? (
                <LinkButton href={`/chiefs/${chief.mainChief.id}`}>
                  {chief.mainChief.name}
                </LinkButton>
              ) : (
                <p className="text-muted">
                  Not linked to a main account. Edit this chief to link one.
                </p>
              )}
            </div>
          </div>
        )}
      </Panel>

      {isLeader && (
        <ChiefResponsibilities chiefId={chief.id} chiefName={chief.name} items={responsibilities} />
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Event details</h2>
        {eventAssignments.length === 0 ? (
          <p className="text-muted">Not linked to any events yet.</p>
        ) : (
          <Panel as="ul" className="m-0 list-none p-0">
            {eventAssignments.map((assignment) => (
              <li
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-2 border-line p-4 not-first:border-t"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <TextLink href={`/events/${assignment.event.id}`} className="font-semibold">
                    {assignment.event.name}
                  </TextLink>
                  <ScopeChip scope={assignment.event.scope} />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>
                    {assignment.slot
                      ? `${formatTimeOfDay(assignment.slot.minutes)} UTC`
                      : "Unassigned"}
                  </span>
                  <ParticipationChip level={assignment.participation} />
                </div>
              </li>
            ))}
          </Panel>
        )}
      </section>

      <NotesSection chiefId={chief.id} notes={notes} isSiteAdmin={user.isSiteAdmin} />
    </div>
  );
}
