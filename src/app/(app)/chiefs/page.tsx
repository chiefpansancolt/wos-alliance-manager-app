import { PageHeader } from "@/app/_shared/PageHeader";
import { LinkButton } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { listAllianceKinds, listRoster } from "@/lib/chiefs/queries";
import {
  activeFilterCount,
  parseRosterQuery,
  rosterQueryString,
  ROSTER_PAGE_SIZE,
  type SearchParamsInput,
} from "@/lib/chiefs/rosterQuery";
import { readPreferences } from "@/lib/preferencesServer";
import { getViewing } from "@/lib/viewing";
import { RosterStats } from "./RosterStats";
import { RosterTable } from "./RosterTable";
import { RosterToolbar } from "./RosterToolbar";

export const metadata = { title: "Chiefs | Alliance Tracker" };

export default async function ChiefsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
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
        title="Chiefs"
        description="One list across both alliances, tagged by alliance. Leadership only: chiefs are records here, not users."
        actions={
          <LinkButton href="/chiefs/new" variant="primary">
            + Add chief
          </LinkButton>
        }
      />
      <RosterStats stats={stats} />
      <RosterToolbar filters={filters} showAllianceFilter={viewing === "both" && hasFarmAlliance} />
      {rows.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">
            {isFiltered ? "No chiefs match these filters." : "No chiefs yet."}
          </p>
          <p className="mt-1 mb-4 text-muted">
            {isFiltered
              ? "Try removing a filter or searching for something else."
              : "Add your first chief to start building the roster."}
          </p>
          {isFiltered ? (
            <LinkButton href="/chiefs">Clear filters</LinkButton>
          ) : (
            <LinkButton href="/chiefs/new" variant="primary">
              + Add chief
            </LinkButton>
          )}
        </Panel>
      ) : (
        <>
          <RosterTable rows={rows} numberFormat={numberFormat} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
            <span>
              Showing {firstShown}-{firstShown + rows.length - 1} of {total}
            </span>
            <div className="flex gap-2">
              <LinkButton href={pageHref(page - 1)} disabled={page <= 1}>
                Prev
              </LinkButton>
              <LinkButton href={pageHref(page + 1)} disabled={page >= pageCount}>
                Next
              </LinkButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
