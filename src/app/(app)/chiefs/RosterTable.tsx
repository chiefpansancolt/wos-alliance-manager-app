import { useLocale, useTranslations } from "next-intl";
import { timeZoneLabel } from "@/lib/timeZones";
import { Panel } from "@/app/_shared/ui/Panel";
import { TextLink } from "@/app/_shared/ui/Button";
import { formatFurnace, formatPower } from "@/lib/chiefs/labels";
import type { NumberFormat } from "@/lib/preferences";
import type { ChiefStatusValue, RLevelValue } from "@/lib/chiefs/labels";
import { AllianceChip, RLevelChip, StatusChip } from "./chips";
import { ChiefAvatar } from "./ChiefAvatar";

export interface RosterRow {
  id: string;
  name: string;
  avatarUrl: string | null;
  gameId: string;
  rLevel: RLevelValue;
  alliance: "main" | "farm";
  accountType: "main" | "farm";
  mainChief: { id: string; name: string } | null;
  furnaceLevel: number;
  power: number;
  region: string;
  status: ChiefStatusValue;
}

function AccountCell({ row }: { row: RosterRow }) {
  const t = useTranslations("chiefs.table");
  const types = useTranslations("labels.accountType");
  if (row.accountType === "main") return <>{types("main")}</>;
  return (
    <>
      {types("farm")}
      <div className="text-xs text-muted">
        {row.mainChief ? (
          <>
            {t("mainLabel")}{" "}
            <TextLink href={`/chiefs/${row.mainChief.id}`}>{row.mainChief.name}</TextLink>
          </>
        ) : (
          t("unlinked")
        )}
      </div>
    </>
  );
}

function RosterCard({ row, numberFormat }: { row: RosterRow; numberFormat: NumberFormat }) {
  const t = useTranslations("chiefs.table");
  const locale = useLocale();
  const details = [
    ["chiefId", row.gameId],
    ["furnace", formatFurnace(row.furnaceLevel)],
    ["power", formatPower(row.power, numberFormat)],
    ["region", timeZoneLabel(row.region, locale)],
  ] as const;
  return (
    <Panel className="p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2.5">
          <ChiefAvatar url={row.avatarUrl} name={row.name} />
          <TextLink href={`/chiefs/${row.id}`} className="text-base font-semibold">
            {row.name}
          </TextLink>
        </span>
        <TextLink
          href={`/chiefs/${row.id}/edit`}
          aria-label={t("editAria", { name: row.name })}
          className="p-2 text-[13px]"
        >
          {t("edit")}
        </TextLink>
      </div>
      <div className="my-3 flex flex-wrap gap-1.5">
        <AllianceChip kind={row.alliance} />
        <RLevelChip level={row.rLevel} />
        <StatusChip status={row.status} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {details.map(([key, value]) => (
          <div key={key}>
            <div className="text-xs font-semibold text-muted">{t(key)}</div>
            <div className="text-sm">{value}</div>
          </div>
        ))}
        <div>
          <div className="text-xs font-semibold text-muted">{t("account")}</div>
          <div className="text-sm">
            <AccountCell row={row} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

const HEADERS = [
  "chief",
  "chiefId",
  "rLevel",
  "alliance",
  "account",
  "furnace",
  "power",
  "region",
  "status",
] as const;

export function RosterTable({
  rows,
  numberFormat,
}: {
  rows: RosterRow[];
  numberFormat: NumberFormat;
}) {
  const t = useTranslations("chiefs.table");
  const locale = useLocale();
  return (
    <>
      <Panel className="relative hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1040px] border-collapse text-sm">
          <thead>
            <tr className="bg-subtle">
              {HEADERS.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b-2 border-line px-3 py-2.5 text-start text-xs font-semibold text-muted"
                >
                  {t(header)}
                </th>
              ))}
              <th scope="col" className="border-b-2 border-line px-3 py-2.5">
                <span className="sr-only">{t("actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="align-top [&:last-child>td]:border-b-0">
                <td className="border-b border-line px-3 py-3">
                  <span className="flex items-center gap-2.5">
                    <ChiefAvatar url={row.avatarUrl} name={row.name} />
                    <TextLink href={`/chiefs/${row.id}`} className="font-semibold">
                      {row.name}
                    </TextLink>
                  </span>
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
                <td className="border-b border-line px-3 py-3">
                  {timeZoneLabel(row.region, locale)}
                </td>
                <td className="border-b border-line px-3 py-3">
                  <StatusChip status={row.status} />
                </td>
                <td className="border-b border-line px-3 py-3">
                  <TextLink
                    href={`/chiefs/${row.id}/edit`}
                    aria-label={t("editAria", { name: row.name })}
                  >
                    {t("edit")}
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
