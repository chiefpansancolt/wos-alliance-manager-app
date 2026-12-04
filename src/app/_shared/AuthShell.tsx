import { Brand } from "./Brand";

interface AuthShellProps {
  headerLabel?: string;
  maxWidth?: number;
  children: React.ReactNode;
}

export function AuthShell({ headerLabel, maxWidth = 680, children }: AuthShellProps) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-2.5 bg-navy px-4 py-4 sm:px-8">
        <Brand />
        {headerLabel && <p className="ml-auto text-[13px] text-navy-muted">{headerLabel}</p>}
      </header>
      <div className="mx-auto px-5 py-8" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  );
}
