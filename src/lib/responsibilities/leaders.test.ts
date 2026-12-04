import { describe, expect, it } from "vitest";
import { compareLeaders, isLeaderLevel } from "./leaders";

describe("isLeaderLevel", () => {
  it("accepts R5 and R4 only", () => {
    expect(isLeaderLevel("R5")).toBe(true);
    expect(isLeaderLevel("R4")).toBe(true);
    expect(isLeaderLevel("R3")).toBe(false);
    expect(isLeaderLevel("")).toBe(false);
  });
});

describe("compareLeaders", () => {
  it("sorts R5 before R4, then by name", () => {
    const sorted = [
      { rLevel: "R4", name: "Beta" },
      { rLevel: "R5", name: "Zed" },
      { rLevel: "R4", name: "Alpha" },
    ].sort(compareLeaders);
    expect(sorted.map((l) => l.name)).toEqual(["Zed", "Alpha", "Beta"]);
  });
});
