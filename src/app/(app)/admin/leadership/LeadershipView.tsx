"use client";

import { useState } from "react";
import { AdminNotice } from "@/app/_shared/AdminNotice";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Button } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { Panel } from "@/app/_shared/ui/Panel";
import type { LeadershipRow } from "@/lib/invites/queries";
import { RLevelChip } from "../../chiefs/chips";
import { CopyLinkButton } from "./CopyLinkButton";
import { ExpirySetting } from "./ExpirySetting";
import { InviteDialog, type InviteOptions } from "./InviteDialog";
import { ResetPasswordDialog } from "./ResetPasswordDialog";
import { RevokeDialog } from "./RevokeDialog";

const STATUS_STYLES = {
  active: "border-primary bg-primary text-on-primary",
  pending: "border-primary bg-surface text-link",
  expired: "border-dashed border-muted bg-surface text-muted",
} as const;

const STATUS_LABELS = { active: "Active", pending: "Pending", expired: "Expired" } as const;

function Actions({
  row,
  emailReady,
  onReset,
  onRevoke,
}: {
  row: LeadershipRow;
  emailReady: boolean;
  onReset: (row: LeadershipRow) => void;
  onRevoke: (row: LeadershipRow) => void;
}) {
  return (
    <div className="flex flex-wrap items-center">
      {row.link && <CopyLinkButton link={row.link} />}
      {row.kind === "user" && !row.isSelf && (
        <Button
          variant="text"
          disabled={!emailReady}
          title={emailReady ? undefined : "Set up email first"}
          aria-label={`Reset password for ${row.name}`}
          onClick={() => onReset(row)}
        >
          Reset password
        </Button>
      )}
      {!row.isSelf && (
        <Button
          variant="textDanger"
          aria-label={`Revoke ${row.kind === "invite" ? row.email : row.name}`}
          onClick={() => onRevoke(row)}
        >
          Revoke
        </Button>
      )}
    </div>
  );
}

export function LeadershipView({
  rows,
  options,
}: {
  rows: LeadershipRow[];
  options: InviteOptions;
}) {
  const [inviting, setInviting] = useState(false);
  const [revoking, setRevoking] = useState<LeadershipRow | null>(null);
  const [resetting, setResetting] = useState<LeadershipRow | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Leadership access"
        description="Only R5 and R4 sign in. There is one R5; the site admin can be any rank. Chiefs are tracked as records and never need an account."
        actions={
          <Button variant="primary" onClick={() => setInviting(true)}>
            + Invite leadership
          </Button>
        }
      />
      <AdminNotice />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Leadership and invites</h2>
        <Panel className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-subtle">
                {["Person", "Rank", "Site admin", "Manages", "Expires", "Status"].map((header) => (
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
                <tr key={row.key} className="align-top [&:last-child>td]:border-b-0">
                  <td className="border-b border-line px-3 py-3">
                    <div className="font-semibold">
                      {row.name}
                      {row.isSelf && <span className="font-normal text-muted"> (you)</span>}
                    </div>
                    <div className="text-xs text-muted">{row.email}</div>
                  </td>
                  <td className="border-b border-line px-3 py-3">{row.rank}</td>
                  <td className="border-b border-line px-3 py-3">
                    {row.isSiteAdmin ? "Yes" : "No"}
                  </td>
                  <td className="border-b border-line px-3 py-3">{row.manages}</td>
                  <td className="border-b border-line px-3 py-3">{row.expires}</td>
                  <td className="border-b border-line px-3 py-3">
                    <Chip className={STATUS_STYLES[row.status]}>{STATUS_LABELS[row.status]}</Chip>
                  </td>
                  <td className="border-b border-line px-3 py-1.5 whitespace-nowrap">
                    <Actions
                      row={row}
                      emailReady={options.emailReady}
                      onReset={setResetting}
                      onRevoke={setRevoking}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <div className="flex flex-col gap-3 md:hidden">
          {rows.map((row) => (
            <Panel key={row.key} className="flex flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold">
                    {row.name}
                    {row.isSelf && <span className="font-normal text-muted"> (you)</span>}
                  </div>
                  <div className="text-xs break-all text-muted">{row.email}</div>
                </div>
                <Chip className={STATUS_STYLES[row.status]}>{STATUS_LABELS[row.status]}</Chip>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <RLevelChip level={row.rank} />
                {row.isSiteAdmin && (
                  <Chip className="border-fg bg-surface text-fg">Site admin</Chip>
                )}
                <span className="text-muted">Manages {row.manages}</span>
                {row.status !== "active" && (
                  <span className="text-muted">Expires {row.expires}</span>
                )}
              </div>
              <div className="-ml-3">
                <Actions
                  row={row}
                  emailReady={options.emailReady}
                  onReset={setResetting}
                  onRevoke={setRevoking}
                />
              </div>
            </Panel>
          ))}
        </div>
      </section>

      <Panel as="section" className="flex flex-col gap-3 p-5">
        <h2 className="text-lg font-semibold">Leadership sign-up</h2>
        <p className="text-sm text-muted">
          Sign-up is invite-only: a valid invite link is required, and each link works once.
        </p>
        <ExpirySetting days={options.defaultExpiryDays} />
      </Panel>

      <InviteDialog open={inviting} options={options} onClose={() => setInviting(false)} />
      <RevokeDialog target={revoking} onClose={() => setRevoking(null)} />
      <ResetPasswordDialog target={resetting} onClose={() => setResetting(null)} />
    </div>
  );
}
