import { getLogoVersion } from "@/lib/siteLogo";
import { Brand } from "./Brand";

interface AuthShellProps {
  headerLabel?: string;
  maxWidth?: number;
  children: React.ReactNode;
}

export async function AuthShell({ headerLabel, maxWidth = 680, children }: AuthShellProps) {
  const logoVersion = await getLogoVersion();

  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-2.5 bg-navy px-4 py-4 sm:px-8">
        <Brand logoVersion={logoVersion} />
        {headerLabel && <p className="ms-auto text-[13px] text-navy-muted">{headerLabel}</p>}
      </header>
      <main className="mx-auto px-5 py-8" style={{ maxWidth }}>
        {children}
      </main>
    </div>
  );
}
