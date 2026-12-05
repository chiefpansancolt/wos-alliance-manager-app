import { describe, expect, it } from "vitest";
import { differsFromGame } from "./changes";

const stored = {
  name: "Frost",
  power: BigInt(1000),
  furnaceLevel: 35,
  avatarUrl: "https://a.example/1.png",
};
const game = { name: "Frost", power: 1000, furnaceLevel: 35, avatarUrl: "https://a.example/1.png" };

describe("differsFromGame", () => {
  it("is false when every field matches", () => {
    expect(differsFromGame(stored, game)).toBe(false);
  });

  it.each([
    ["name", { name: "Frosty" }],
    ["power", { power: 2000 }],
    ["furnace level", { furnaceLevel: 36 }],
    ["avatar", { avatarUrl: null }],
  ])("is true when the %s changed", (_field, change) => {
    expect(differsFromGame(stored, { ...game, ...change })).toBe(true);
  });
});
