import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { LinkButton } from "@/app/_shared/Links";
import { PageHeader } from "@/app/_shared/PageHeader";
import { listAllianceKinds, listRoster } from "@/lib/chiefs/queries";
import {
  activeFilterCount,
  parseRosterQuery,
  rosterQueryString,
  ROSTER_PAGE_SIZE,
  type SearchParamsInput,
} from "@/lib/chiefs/rosterQuery";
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
  const { rows, total, page, pageCount, stats } = await listRoster(filters, viewing);

  const isFiltered = filters.q !== "" || activeFilterCount(filters) > 0;
  const firstShown = (page - 1) * ROSTER_PAGE_SIZE + 1;
  const pageHref = (target: number) => {
    const qs = rosterQueryString({ ...filters, page: target });
    return qs ? `/chiefs?${qs}` : "/chiefs";
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <PageHeader
        title="Chiefs"
        description="One list across both alliances, tagged by alliance. Leadership only: chiefs are records here, not users."
        actions={
          <LinkButton href="/chiefs/new" variant="contained" size="large">
            + Add chief
          </LinkButton>
        }
      />
      <RosterStats stats={stats} />
      <RosterToolbar filters={filters} showAllianceFilter={viewing === "both" && hasFarmAlliance} />
      {rows.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 600 }}>
            {isFiltered ? "No chiefs match these filters." : "No chiefs yet."}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
            {isFiltered
              ? "Try removing a filter or searching for something else."
              : "Add your first chief to start building the roster."}
          </Typography>
          {isFiltered ? (
            <LinkButton href="/chiefs" variant="outlined" color="inherit" size="large">
              Clear filters
            </LinkButton>
          ) : (
            <LinkButton href="/chiefs/new" variant="contained" size="large">
              + Add chief
            </LinkButton>
          )}
        </Paper>
      ) : (
        <>
          <RosterTable rows={rows} />
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              color: "text.secondary",
              fontSize: 13,
            }}
          >
            <span>
              Showing {firstShown}-{firstShown + rows.length - 1} of {total}
            </span>
            <Box sx={{ display: "flex", gap: 1 }}>
              <LinkButton
                href={pageHref(page - 1)}
                disabled={page <= 1}
                variant="outlined"
                color="inherit"
                size="large"
              >
                Prev
              </LinkButton>
              <LinkButton
                href={pageHref(page + 1)}
                disabled={page >= pageCount}
                variant="outlined"
                color="inherit"
                size="large"
              >
                Next
              </LinkButton>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}
