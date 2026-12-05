"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/app/_shared/PageHeader";
import { Button } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { characterCount, STOCK_MESSAGE_MAX_LENGTH } from "@/lib/messages/limits";
import { DeleteMessageDialog } from "./DeleteMessageDialog";
import { MessageDialog, type StockMessageItem } from "./MessageDialog";

type Editor = { item: StockMessageItem | null } | null;

function MessageCard({ item, onEdit }: { item: StockMessageItem; onEdit: () => void }) {
  const t = useTranslations("messages");
  const common = useTranslations("common");
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(item.body);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <Panel as="section" className="flex min-w-0 flex-col gap-3 p-5">
      <h2 className="text-base font-semibold [overflow-wrap:anywhere]">{item.title}</h2>
      <p className="flex-1 text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap">
        {item.body}
      </p>
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <Button variant="outline" onClick={copy} aria-label={t("copyAria", { title: item.title })}>
          {copied === "yes" ? t("copied") : t("copy")}
        </Button>
        <Button variant="text" onClick={onEdit} aria-label={t("editAria", { title: item.title })}>
          {common("edit")}
        </Button>
        <span className="ms-auto text-xs text-muted tabular-nums">
          {t("counter", { count: characterCount(item.body), max: STOCK_MESSAGE_MAX_LENGTH })}
        </span>
      </div>
      <span role="status" className="sr-only">
        {copied === "yes" ? t("copied") : copied === "failed" ? t("copyFailed") : ""}
      </span>
      {copied === "failed" && <p className="text-xs text-danger">{t("copyFailed")}</p>}
    </Panel>
  );
}

export function MessagesView({ messages }: { messages: StockMessageItem[] }) {
  const t = useTranslations("messages");
  const [editor, setEditor] = useState<Editor>(null);
  const [deleting, setDeleting] = useState<StockMessageItem | null>(null);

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
      {messages.length === 0 ? (
        <Panel className="p-8 text-center">
          <p className="font-semibold">{t("emptyTitle")}</p>
          <p className="mt-1 text-muted">{t("emptyBody")}</p>
        </Panel>
      ) : (
        <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {messages.map((item) => (
            <MessageCard key={item.id} item={item} onEdit={() => setEditor({ item })} />
          ))}
        </div>
      )}
      <MessageDialog
        open={editor !== null}
        item={editor?.item ?? null}
        onClose={() => setEditor(null)}
        onDelete={(item) => {
          setEditor(null);
          setDeleting(item);
        }}
      />
      <DeleteMessageDialog target={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}
