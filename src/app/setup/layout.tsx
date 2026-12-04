import { AuthShell } from "@/app/_shared/AuthShell";

export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell headerLabel="First-time setup">{children}</AuthShell>;
}
