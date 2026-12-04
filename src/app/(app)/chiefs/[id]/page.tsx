import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { LinkButton, TextLink } from "@/app/_shared/Links";
import { requireUser } from "@/lib/auth/guards";
import {
  ACCOUNT_TYPE_LABELS,
  REGION_LABELS,
  STATUS_LABELS,
  formatFurnace,
  formatPower,
} from "@/lib/chiefs/labels";
import { getChief, listChiefNotes } from "@/lib/chiefs/queries";
import { formatUtcTimestamp } from "@/lib/formatDate";
import { AllianceChip, RLevelChip, StatusChip } from "../chips";
import { NotesSection, type NoteView } from "../NotesSection";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const chief = await getChief((await params).id);
  return { title: `${chief?.name ?? "Chief"} | Alliance Tracker` };
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>{label}</Box>
      <Box sx={{ fontSize: 16, fontWeight: 600, mt: 0.25 }}>{value}</Box>
    </Box>
  );
}

export default async function ChiefProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user, chief] = await Promise.all([requireUser(), getChief(id)]);
  if (!chief) notFound();

  const notes: NoteView[] = (await listChiefNotes(chief.id)).map((note) => ({
    id: note.id,
    text: note.text,
    when: formatUtcTimestamp(note.createdAt),
    authorName: note.author?.displayName ?? "Former leader",
    authorRank: note.author?.rank ?? null,
    canEdit: user.isSiteAdmin || note.authorId === user.id,
  }));

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <TextLink href="/chiefs" sx={{ fontSize: 14, alignSelf: "flex-start" }}>
        &larr; Chiefs
      </TextLink>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Typography variant="h1" sx={{ fontSize: 26, fontWeight: 600 }}>
            {chief.name}
          </Typography>
          <AllianceChip kind={chief.alliance} />
          <RLevelChip level={chief.rLevel} />
          <StatusChip status={chief.status} />
        </Box>
        <LinkButton
          href={`/chiefs/${chief.id}/edit`}
          variant="outlined"
          color="inherit"
          size="large"
        >
          Edit chief
        </LinkButton>
      </Box>

      <Paper variant="outlined" component="section" sx={{ p: 2.5 }}>
        <Typography variant="h2" sx={{ fontSize: 18, mb: 1.75 }}>
          Profile
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          <ProfileField label="Chief ID" value={chief.gameId} />
          <ProfileField label="R level" value={chief.rLevel} />
          <ProfileField label="Furnace" value={formatFurnace(chief.furnaceLevel)} />
          <ProfileField label="Power" value={formatPower(chief.power)} />
          <ProfileField label="Region" value={REGION_LABELS[chief.region]} />
          <ProfileField
            label="Alliance"
            value={chief.alliance === "main" ? "Main alliance" : "Farm alliance"}
          />
          <ProfileField label="Account type" value={ACCOUNT_TYPE_LABELS[chief.accountType]} />
          <ProfileField label="Status" value={STATUS_LABELS[chief.status]} />
        </Box>
        {chief.accountType === "main" && chief.farmAccounts.length > 0 && (
          <Box sx={{ mt: 2, pt: 1.75, borderTop: 1, borderColor: "divider" }}>
            <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>
              LINKED FARM ACCOUNTS
            </Box>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
              {chief.farmAccounts.map((farm) => (
                <LinkButton
                  key={farm.id}
                  href={`/chiefs/${farm.id}`}
                  variant="outlined"
                  color="inherit"
                  size="large"
                >
                  {farm.name}
                </LinkButton>
              ))}
            </Box>
          </Box>
        )}
        {chief.accountType === "farm" && (
          <Box sx={{ mt: 2, pt: 1.75, borderTop: 1, borderColor: "divider" }}>
            <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>MAIN ACCOUNT</Box>
            <Box sx={{ mt: 1 }}>
              {chief.mainChief ? (
                <LinkButton
                  href={`/chiefs/${chief.mainChief.id}`}
                  variant="outlined"
                  color="inherit"
                  size="large"
                >
                  {chief.mainChief.name}
                </LinkButton>
              ) : (
                <Typography color="text.secondary">
                  Not linked to a main account. Edit this chief to link one.
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </Paper>

      <NotesSection chiefId={chief.id} notes={notes} isSiteAdmin={user.isSiteAdmin} />
    </Box>
  );
}
