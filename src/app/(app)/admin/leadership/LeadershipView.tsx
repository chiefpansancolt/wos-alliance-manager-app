"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AdminNotice } from "@/app/_shared/AdminNotice";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Button } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { Panel } from "@/app/_shared/ui/Panel";
import type { LeadershipRow, UserRow } from "@/lib/invites/queries";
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

function Actions({
  row,
  emailReady,
  onReset,
  onRevoke,
}: {
  row: LeadershipRow;
  emailReady: boolean;
  onReset: (row: UserRow) => void;
  onRevoke: (row: LeadershipRow) => void;
}) {
  const t = useTranslations("leadership");
  return (
    <div className="flex flex-wrap items-center">
      {row.link && <CopyLinkButton link={row.link} />}
      {row.kind === "user" && !row.isSelf && (
        <Button
          variant="text"
          disabled={!emailReady}
          title={emailReady ? undefined : t("setUpEmailFirst")}
          aria-label={t("resetAria", { name: row.name })}
          onClick={() => onReset(row)}
        >
          {t("resetPassword")}
        </Button>
      )}
      {!row.isSelf && (
        <Button
          variant="textDanger"
          aria-label={t("revokeAria", {
            target: row.kind === "invite" ? (row.email ?? row.name) : row.name,
          })}
          onClick={() => onRevoke(row)}
        >
          {t("revoke")}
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
  const t = useTranslations("leadership");
  const types = useTranslations("labels.accountType");
  const locale = useLocale();
  const [inviting, setInviting] = useState(false);
  const [revoking, setRevoking] = useState<LeadershipRow | null>(null);
  const [resetting, setResetting] = useState<UserRow | null>(null);

  const managesText = (row: LeadershipRow) =>
    row.manages.length === 0
      ? t("noAlliances")
      : new Intl.ListFormat(locale, { type: "unit", style: "narrow" }).format(
          row.manages.map((kind) => types(kind)),
        );
  const expiresText = (row: LeadershipRow) => {
    if (row.expires === null) return t("expiry.na");
    if (row.expires === "expired") return t("expiry.expired");
    const { unit, amount } = row.expires;
    return t(`expiry.${unit}`, { count: amount, amount: String(amount) });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button variant="primary" onClick={() => setInviting(true)}>
            {t("invite")}
          </Button>
        }
      />
      <AdminNotice />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("listTitle")}</h2>
        <Panel className="relative hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-subtle">
                {(["person", "rank", "siteAdmin", "manages", "expires", "status"] as const).map(
                  (header) => (
                    <th
                      key={header}
                      scope="col"
                      className="border-b-2 border-line px-3 py-2.5 text-start text-xs font-semibold text-muted"
                    >
                      {t(`columns.${header}`)}
                    </th>
                  ),
                )}
                <th scope="col" className="border-b-2 border-line px-3 py-2.5">
                  <span className="sr-only">{t("columns.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="align-top [&:last-child>td]:border-b-0">
                  <td className="border-b border-line px-3 py-3">
                    <div className="font-semibold">
                      {row.name}
                      {row.isSelf && <span className="font-normal text-muted"> {t("you")}</span>}
                    </div>
                    {row.email && <div className="text-xs text-muted">{row.email}</div>}
                  </td>
                  <td className="border-b border-line px-3 py-3">{row.rank}</td>
                  <td className="border-b border-line px-3 py-3">
                    {row.isSiteAdmin ? t("yes") : t("no")}
                  </td>
                  <td className="border-b border-line px-3 py-3">{managesText(row)}</td>
                  <td className="border-b border-line px-3 py-3">{expiresText(row)}</td>
                  <td className="border-b border-line px-3 py-3">
                    <Chip className={STATUS_STYLES[row.status]}>{t(`status.${row.status}`)}</Chip>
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
                    {row.isSelf && <span className="font-normal text-muted"> {t("you")}</span>}
                  </div>
                  {row.email && <div className="text-xs break-all text-muted">{row.email}</div>}
                </div>
                <Chip className={STATUS_STYLES[row.status]}>{t(`status.${row.status}`)}</Chip>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <RLevelChip level={row.rank} />
                {row.isSiteAdmin && (
                  <Chip className="border-fg bg-surface text-fg">{t("columns.siteAdmin")}</Chip>
                )}
                <span className="text-muted">{t("manages", { alliances: managesText(row) })}</span>
                {row.status !== "active" && (
                  <span className="text-muted">
                    {t("expiresLabel", { when: expiresText(row) })}
                  </span>
                )}
              </div>
              <div className="-ms-3">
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
        <h2 className="text-lg font-semibold">{t("signUp.title")}</h2>
        <p className="text-sm text-muted">{t("signUp.body")}</p>
        <ExpirySetting days={options.defaultExpiryDays} />
      </Panel>

      <InviteDialog open={inviting} options={options} onClose={() => setInviting(false)} />
      <RevokeDialog target={revoking} onClose={() => setRevoking(null)} />
      <ResetPasswordDialog target={resetting} onClose={() => setResetting(null)} />
    </div>
  );
}
