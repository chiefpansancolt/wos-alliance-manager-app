import { describe, expect, it } from "vitest";
import { rankSlots, topSlot } from "./slots";

const slot = (position: number, votes: number | null) => ({ position, votes });

describe("rankSlots", () => {
  it("orders by votes, then by entry order", () => {
    const ranked = rankSlots([slot(0, null), slot(1, 4), slot(2, 18), slot(3, null)]);
    expect(ranked.map((s) => s.position)).toEqual([2, 1, 0, 3]);
  });
});

describe("topSlot", () => {
  it("returns the clear winner", () => {
    expect(topSlot([slot(0, 9), slot(1, 18)])?.position).toBe(1);
  });

  it("returns null with no votes or a tie", () => {
    expect(topSlot([slot(0, null), slot(1, null)])).toBeNull();
    expect(topSlot([slot(0, 5), slot(1, 5)])).toBeNull();
    expect(topSlot([])).toBeNull();
  });
});
