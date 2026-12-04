import Box from "@mui/material/Box";
import { SETUP_STEPS, stepIndex, type SetupStepKey } from "@/lib/setup/steps";

export function StepIndicator({ active }: { active: SetupStepKey }) {
  const activeIndex = stepIndex(active);

  return (
    <Box
      component="ol"
      sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: "8px 20px" }}
    >
      {SETUP_STEPS.map((step, index) => {
        const isActive = index === activeIndex;
        const isDone = index < activeIndex;
        return (
          <Box
            component="li"
            key={step.key}
            aria-current={isActive ? "step" : undefined}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontSize: 13,
              fontWeight: isActive ? 700 : 400,
              color: isActive ? "text.primary" : "text.secondary",
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
                fontWeight: 600,
                border: 1,
                borderColor: isActive ? "primary.main" : isDone ? "text.primary" : "divider",
                bgcolor: isActive ? "primary.main" : isDone ? "text.primary" : "background.paper",
                color: isActive
                  ? "primary.contrastText"
                  : isDone
                    ? "background.paper"
                    : "text.secondary",
              }}
            >
              {index + 1}
            </Box>
            {step.label}
          </Box>
        );
      })}
    </Box>
  );
}
