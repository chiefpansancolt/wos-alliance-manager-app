"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Button } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { Panel } from "@/app/_shared/ui/Panel";
import { RLevelChip } from "../chiefs/chips";
import { DeleteResponsibilityDialog } from "./DeleteResponsibilityDialog";
import { ResponsibilityDialog, type Leader, type ResponsibilityItem } from "./ResponsibilityDialog";

type Editor = { item: ResponsibilityItem | null } | null;

function LeaderChips({ leaders }: { leaders: Leader[] }) {
  const common = useTranslations("common");
  if (leaders.length === 0) {
    return (
      <Chip className="border-dashed border-muted bg-surface text-muted">
        {common("unassigned")}
      </Chip>
    );
  }
  return (
    <>
      {leaders.map((leader) => (
        <Chip key={leader.id} className="border-line bg-surface text-fg">
          {leader.name} {leader.rLevel}
        </Chip>
      ))}
    </>
  );
}

export function ResponsibilitiesView({
  responsibilities,
  leaders,
}: {
  responsibilities: ResponsibilityItem[];
  leaders: Leader[];
}) {
  const t = useTranslations("responsibilities");
  const common = useTranslations("common");
  const [editor, setEditor] = useState<Editor>(null);
  const [deleting, setDeleting] = useState<ResponsibilityItem | null>(null);

  const byLeader = leaders.map((leader) => ({
    ...leader,
    items: responsibilities.filter((item) => item.leaders.some((l) => l.id === leader.id)),
  }));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button variant="primary" onClick={() => setEditor({ item: null })}>
            {t("add")}
          </Button>
        }
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("byResponsibility")}</h2>
        {responsibilities.length === 0 ? (
          <Panel className="p-8 text-center">
            <p className="font-semibold">{t("emptyTitle")}</p>
            <p className="mt-1 text-muted">{t("emptyBody")}</p>
          </Panel>
        ) : (
          <>
            <Panel className="relative hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="bg-subtle">
                    {(["responsibility", "description", "assignedTo"] as const).map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="border-b-2 border-line px-3 py-2.5 text-start text-xs font-semibold text-muted"
                      >
                        {t(`columns.${header}`)}
                      </th>
                    ))}
                    <th scope="col" className="border-b-2 border-line px-3 py-2.5">
                      <span className="sr-only">{t("columns.actions")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {responsibilities.map((item) => (
                    <tr key={item.id} className="align-top [&:last-child>td]:border-b-0">
                      <td className="border-b border-line px-3 py-3 font-semibold">{item.name}</td>
                      <td className="border-b border-line px-3 py-3 text-muted">
                        {item.description}
                      </td>
                      <td className="border-b border-line px-3 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <LeaderChips leaders={item.leaders} />
                        </div>
                      </td>
                      <td className="border-b border-line px-3 py-1.5">
                        <Button
                          variant="text"
                          aria-label={t("editAria", { name: item.name })}
                          onClick={() => setEditor({ item })}
                        >
                          {common("edit")}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
            <div className="flex flex-col gap-3 md:hidden">
              {responsibilities.map((item) => (
                <Panel key={item.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{item.name}</span>
                    <Button
                      variant="text"
                      className="-me-3 -mt-2"
                      aria-label={t("editAria", { name: item.name })}
                      onClick={() => setEditor({ item })}
                    >
                      {common("edit")}
                    </Button>
                  </div>
                  {item.description && <p className="text-sm text-muted">{item.description}</p>}
                  <div className="flex flex-wrap gap-1.5">
                    <LeaderChips leaders={item.leaders} />
                  </div>
                </Panel>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("byLeader")}</h2>
        {byLeader.length === 0 ? (
          <p className="text-muted">{t("noLeaders")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {byLeader.map((leader) => (
              <Panel key={leader.id} className="flex min-w-0 flex-col gap-2.5 p-5">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/chiefs/${leader.id}`}
                    className="text-base font-semibold text-link underline underline-offset-2 hover:no-underline"
                  >
                    {leader.name}
                  </Link>
                  <RLevelChip level={leader.rLevel} />
                </div>
                <p className="text-[13px] text-muted">
                  {t("count", { count: leader.items.length, amount: String(leader.items.length) })}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {leader.items.map((item) => (
                    <Chip key={item.id} className="border-fg bg-surface text-fg">
                      {item.name}
                    </Chip>
                  ))}
                </div>
              </Panel>
            ))}
          </div>
        )}
      </section>

      <ResponsibilityDialog
        open={editor !== null}
        item={editor?.item ?? null}
        leaders={leaders}
        onClose={() => setEditor(null)}
        onDelete={(item) => {
          setEditor(null);
          setDeleting(item);
        }}
      />
      <DeleteResponsibilityDialog target={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}
