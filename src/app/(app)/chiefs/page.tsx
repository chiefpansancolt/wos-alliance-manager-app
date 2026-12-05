import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { LinkButton } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { requireUser } from "@/lib/auth/guards";
import { listAllianceKinds, listRoster } from "@/lib/chiefs/queries";
import {
  activeFilterCount,
  parseRosterQuery,
  rosterQueryString,
  ROSTER_PAGE_SIZE,
  type SearchParamsInput,
} from "@/lib/chiefs/rosterQuery";
import { isGameLookupConfigured } from "@/lib/gameStats/client";
import { readPreferences } from "@/lib/preferencesServer";
import { getViewing } from "@/lib/viewing";
import { RosterStats } from "./RosterStats";
import { RosterTable } from "./RosterTable";
import { RosterToolbar } from "./RosterToolbar";

export async function generateMetadata() {
  return { title: await pageTitle("chiefs") };
}

export default async function ChiefsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const t = await getTranslations("chiefs");
  const user = await requireUser();
  const filters = parseRosterQuery(await searchParams);
  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);
  const { numberFormat } = await readPreferences();
  const { rows, total, page, pageCount, stats } = await listRoster(filters, viewing);

  const isFiltered = filters.q !== "" || activeFilterCount(filters) > 0;
  const firstShown = (page - 1) * ROSTER_PAGE_SIZE + 1;
  const pageHref = (target: number) => {
    const qs = rosterQueryString({ ...filters, page: target });
    return qs ? `/chiefs?${qs}` : "/chiefs";
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/chiefs/import">{t("import.openButton")}</LinkButton>
            <LinkButton href="/chiefs/new" variant="primary">
              {t("add")}
            </LinkButton>
          </div>
        }
      />
      <RosterStats stats={stats} />
      <RosterToolbar
        filters={filters}
        showAllianceFilter={viewing === "both" && hasFarmAlliance}
        isSiteAdmin={user.isSiteAdmin}
        canRefreshFromGame={isGameLookupConfigured()}
      />
      {rows.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">{isFiltered ? t("emptyFiltered") : t("emptyNone")}</p>
          <p className="mt-1 mb-4 text-muted">
            {isFiltered ? t("emptyFilteredHint") : t("emptyNoneHint")}
          </p>
          {isFiltered ? (
            <LinkButton href="/chiefs">{t("clearFilters")}</LinkButton>
          ) : (
            <LinkButton href="/chiefs/new" variant="primary">
              {t("add")}
            </LinkButton>
          )}
        </Panel>
      ) : (
        <>
          <RosterTable rows={rows} filters={filters} numberFormat={numberFormat} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
            <span>
              {t("showing", {
                from: firstShown,
                to: firstShown + rows.length - 1,
                total,
              })}
            </span>
            <div className="flex gap-2">
              <LinkButton href={pageHref(page - 1)} disabled={page <= 1}>
                {t("prev")}
              </LinkButton>
              <LinkButton href={pageHref(page + 1)} disabled={page >= pageCount}>
                {t("next")}
              </LinkButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
