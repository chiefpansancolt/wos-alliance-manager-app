import { useTranslations } from "next-intl";
import { Panel } from "@/app/_shared/ui/Panel";

interface Stats {
  totalChiefs: number;
  mainAccounts: number;
  farmAccounts: number;
  activeChiefs: number;
}

export function RosterStats({ stats }: { stats: Stats }) {
  const t = useTranslations("chiefs.stats");
  const items = [
    { key: "total", value: stats.totalChiefs },
    { key: "main", value: stats.mainAccounts },
    { key: "farm", value: stats.farmAccounts },
    { key: "active", value: stats.activeChiefs },
  ] as const;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <Panel key={item.key} className="px-4 py-3.5">
          <div className="text-xs font-semibold text-muted">{t(item.key)}</div>
          <div className="mt-1 text-[26px] font-bold">{item.value}</div>
        </Panel>
      ))}
    </div>
  );
}
