import { Panel } from "@/app/_shared/ui/Panel";

interface Stats {
  totalChiefs: number;
  mainAccounts: number;
  farmAccounts: number;
  activeChiefs: number;
}

export function RosterStats({ stats }: { stats: Stats }) {
  const items = [
    { label: "Total chiefs", value: stats.totalChiefs },
    { label: "Main accounts", value: stats.mainAccounts },
    { label: "Farm accounts", value: stats.farmAccounts },
    { label: "Active status", value: stats.activeChiefs },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <Panel key={item.label} className="px-4 py-3.5">
          <div className="text-xs font-semibold text-muted">{item.label}</div>
          <div className="mt-1 text-[26px] font-bold">{item.value}</div>
        </Panel>
      ))}
    </div>
  );
}
