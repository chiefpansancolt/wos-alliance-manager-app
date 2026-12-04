import { Panel } from "@/app/_shared/ui/Panel";
import { TextLink } from "@/app/_shared/ui/Button";
import type { EventScopeValue, EventStatusValue } from "@/lib/events/labels";
import { formatTimeOfDay } from "@/lib/events/time";
import { EventStatusChip, ScopeChip } from "./chips";

export interface EventRow {
  id: string;
  name: string;
  scope: EventScopeValue;
  status: EventStatusValue;
  slots: { minutes: number }[];
  assigned: number;
  eligible: number;
  regular: number;
}

const slotCount = (row: EventRow) =>
  `${row.slots.length} time slot${row.slots.length === 1 ? "" : "s"}`;
const loggedTimes = (row: EventRow) =>
  row.slots.map((slot) => formatTimeOfDay(slot.minutes)).join(", ");

export function EventsTable({ rows }: { rows: EventRow[] }) {
  return (
    <>
      <Panel className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-subtle">
              {[
                "Event",
                "Alliance",
                "Logged times (UTC)",
                "Chiefs assigned",
                "Regular participants",
                "Status",
              ].map((header) => (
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
            {rows.map((row) => (
              <tr key={row.id} className="align-top [&:last-child>td]:border-b-0">
                <td className="border-b border-line px-3 py-3">
                  <TextLink href={`/events/${row.id}`} className="font-semibold">
                    {row.name}
                  </TextLink>
                  <div className="text-xs text-muted">{slotCount(row)}</div>
                </td>
                <td className="border-b border-line px-3 py-3">
                  <ScopeChip scope={row.scope} />
                </td>
                <td className="border-b border-line px-3 py-3">{loggedTimes(row)}</td>
                <td className="border-b border-line px-3 py-3">
                  {row.assigned} / {row.eligible}
                </td>
                <td className="border-b border-line px-3 py-3">{row.regular}</td>
                <td className="border-b border-line px-3 py-3">
                  <EventStatusChip status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <Panel key={row.id} className="p-4">
            <TextLink href={`/events/${row.id}`} className="text-base font-semibold">
              {row.name}
            </TextLink>
            <div className="text-xs text-muted">{slotCount(row)}</div>
            <div className="my-3 flex flex-wrap gap-1.5">
              <ScopeChip scope={row.scope} />
              <EventStatusChip status={row.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-muted">Logged times (UTC)</div>
                {loggedTimes(row)}
              </div>
              <div>
                <div className="text-xs font-semibold text-muted">Chiefs assigned</div>
                {row.assigned} / {row.eligible}
              </div>
              <div>
                <div className="text-xs font-semibold text-muted">Regular participants</div>
                {row.regular}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
