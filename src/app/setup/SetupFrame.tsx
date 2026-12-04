import { Panel } from "@/app/_shared/ui/Panel";
import type { SetupStepKey } from "@/lib/setup/steps";
import { StepIndicator } from "./StepIndicator";

interface SetupFrameProps {
  active: SetupStepKey;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function SetupFrame({ active, title, description, children }: SetupFrameProps) {
  return (
    <div className="flex flex-col gap-5">
      <StepIndicator active={active} />
      <Panel className="p-5 sm:p-6">
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-[26px] leading-tight font-semibold">{title}</h1>
            <p className="mt-1 text-muted">{description}</p>
          </div>
          {children}
        </div>
      </Panel>
    </div>
  );
}
