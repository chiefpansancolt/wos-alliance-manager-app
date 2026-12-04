import { Panel } from "@/app/_shared/ui/Panel";
import { TextLink } from "@/app/_shared/ui/Button";
import { REGION_LABELS, formatFurnace, formatPower } from "@/lib/chiefs/labels";
import type { NumberFormat } from "@/lib/preferences";
import type { ChiefStatusValue, RegionValue, RLevelValue } from "@/lib/chiefs/labels";
import { AllianceChip, RLevelChip, StatusChip } from "./chips";

export interface RosterRow {
  id: string;
  name: string;
  gameId: string;
  rLevel: RLevelValue;
  alliance: "main" | "farm";
  accountType: "main" | "farm";
  mainChief: { id: string; name: string } | null;
  furnaceLevel: number;
  power: number;
  region: RegionValue;
  status: ChiefStatusValue;
}

function AccountCell({ row }: { row: RosterRow }) {
  if (row.accountType === "main") return <>Main</>;
  return (
    <>
      Farm
      <div className="text-xs text-muted">
        {row.mainChief ? (
          <>
            Main: <TextLink href={`/chiefs/${row.mainChief.id}`}>{row.mainChief.name}</TextLink>
          </>
        ) : (
          "Unlinked"
        )}
      </div>
    </>
  );
}

function RosterCard({ row, numberFormat }: { row: RosterRow; numberFormat: NumberFormat }) {
  const details = [
    ["Chief ID", row.gameId],
    ["Furnace", formatFurnace(row.furnaceLevel)],
    ["Power", formatPower(row.power, numberFormat)],
    ["Region", REGION_LABELS[row.region]],
  ];
  return (
    <Panel className="p-4">
      <div className="flex items-center justify-between gap-2">
        <TextLink href={`/chiefs/${row.id}`} className="text-base font-semibold">
          {row.name}
        </TextLink>
        <TextLink
          href={`/chiefs/${row.id}/edit`}
          aria-label={`Edit ${row.name}`}
          className="p-2 text-[13px]"
        >
          Edit
        </TextLink>
      </div>
      <div className="my-3 flex flex-wrap gap-1.5">
        <AllianceChip kind={row.alliance} />
        <RLevelChip level={row.rLevel} />
        <StatusChip status={row.status} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <div className="text-xs font-semibold text-muted">{label}</div>
            <div className="text-sm">{value}</div>
          </div>
        ))}
        <div>
          <div className="text-xs font-semibold text-muted">Account</div>
          <div className="text-sm">
            <AccountCell row={row} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

const HEADERS = [
  "Chief",
  "Chief ID",
  "R level",
  "Alliance",
  "Account",
  "Furnace",
  "Power",
  "Region",
  "Status",
];

export function RosterTable({
  rows,
  numberFormat,
}: {
  rows: RosterRow[];
  numberFormat: NumberFormat;
}) {
  return (
    <>
      <Panel className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1040px] border-collapse text-sm">
          <thead>
            <tr className="bg-subtle">
              {HEADERS.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b-2 border-line px-3 py-2.5 text-left text-xs font-semibold text-muted"
                >
                  {header}
                </th>
              ))}
              <th scope="col" className="border-b-2 border-line px-3 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="align-top [&:last-child>td]:border-b-0">
                <td className="border-b border-line px-3 py-3">
                  <TextLink href={`/chiefs/${row.id}`} className="font-semibold">
                    {row.name}
                  </TextLink>
                </td>
                <td className="border-b border-line px-3 py-3">{row.gameId}</td>
                <td className="border-b border-line px-3 py-3">
                  <RLevelChip level={row.rLevel} />
                </td>
                <td className="border-b border-line px-3 py-3">
                  <AllianceChip kind={row.alliance} />
                </td>
                <td className="border-b border-line px-3 py-3">
                  <AccountCell row={row} />
                </td>
                <td className="border-b border-line px-3 py-3">
                  {formatFurnace(row.furnaceLevel)}
                </td>
                <td className="border-b border-line px-3 py-3">
                  {formatPower(row.power, numberFormat)}
                </td>
                <td className="border-b border-line px-3 py-3">{REGION_LABELS[row.region]}</td>
                <td className="border-b border-line px-3 py-3">
                  <StatusChip status={row.status} />
                </td>
                <td className="border-b border-line px-3 py-3">
                  <TextLink href={`/chiefs/${row.id}/edit`} aria-label={`Edit ${row.name}`}>
                    Edit
                  </TextLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <RosterCard key={row.id} row={row} numberFormat={numberFormat} />
        ))}
      </div>
    </>
  );
}
