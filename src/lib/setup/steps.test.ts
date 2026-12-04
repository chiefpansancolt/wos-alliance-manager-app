import { describe, expect, it } from "vitest";
import { isReachable, nextStep, stepPath } from "./steps";

describe("setup steps", () => {
  it("moves through the steps in order and ends at complete", () => {
    expect(nextStep("database")).toBe("admin");
    expect(nextStep("email")).toBe("finish");
    expect(nextStep("finish")).toBe("complete");
  });

  it("allows going back but not skipping ahead", () => {
    expect(isReachable("database", "alliances")).toBe(true);
    expect(isReachable("alliances", "alliances")).toBe(true);
    expect(isReachable("email", "alliances")).toBe(false);
  });

  it("maps a step to its route", () => {
    expect(stepPath("admin")).toBe("/setup/admin");
  });
});
