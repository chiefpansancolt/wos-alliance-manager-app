import { useTranslations } from "next-intl";
import { Panel } from "@/app/_shared/ui/Panel";
import { TextLink } from "@/app/_shared/ui/Button";
import type { EventScopeValue } from "@/lib/events/labels";
import { formatTimeOfDay } from "@/lib/events/time";
import { ScopeChip } from "./chips";

export interface EventRow {
  id: string;
  name: string;
  scope: EventScopeValue;
  slots: { minutes: number }[];
  assigned: number;
  eligible: number;
  regular: number;
}

const loggedTimes = (row: EventRow) =>
  row.slots.map((slot) => formatTimeOfDay(slot.minutes)).join(", ");

const HEADERS = ["event", "alliance", "logged", "assigned", "regular"] as const;

export function EventsTable({ rows }: { rows: EventRow[] }) {
  const t = useTranslations("events");
  const slotCount = (row: EventRow) =>
    t("slotCount", { count: row.slots.length, amount: String(row.slots.length) });
  return (
    <>
      <Panel className="relative hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-subtle">
              {HEADERS.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b-2 border-line px-3 py-2.5 text-start text-xs font-semibold text-muted"
                >
                  {t(`table.${header}`)}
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
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-muted">{t("table.logged")}</div>
                {loggedTimes(row)}
              </div>
              <div>
                <div className="text-xs font-semibold text-muted">{t("table.assigned")}</div>
                {row.assigned} / {row.eligible}
              </div>
              <div>
                <div className="text-xs font-semibold text-muted">{t("table.regular")}</div>
                {row.regular}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
