import { describe, expect, it } from "vitest";
import { activeFilterCount, parseRosterQuery, rosterQueryString } from "./rosterQuery";

describe("parseRosterQuery", () => {
  it("returns empty filters and page 1 for no params", () => {
    const filters = parseRosterQuery({});
    expect(filters.page).toBe(1);
    expect(filters.q).toBe("");
    expect(activeFilterCount(filters)).toBe(0);
  });

  it("keeps only known list values", () => {
    const filters = parseRosterQuery({ r: "R5,R9,R4", status: "active,bogus", alliance: "farm" });
    expect(filters.rLevel).toEqual(["R5", "R4"]);
    expect(filters.status).toEqual(["active"]);
    expect(filters.alliance).toEqual(["farm"]);
  });

  it("reads furnace and power ranges and ignores bad numbers", () => {
    const filters = parseRosterQuery({
      furnaceFrom: "30",
      furnaceTo: "99",
      powerMin: "100M",
      powerMax: "nope",
    });
    expect(filters.furnaceFrom).toBe(30);
    expect(filters.furnaceTo).toBeUndefined();
    expect(filters.powerMin).toBe(100_000_000);
    expect(filters.powerMax).toBeUndefined();
  });

  it("falls back to page 1 for an invalid page", () => {
    expect(parseRosterQuery({ page: "0" }).page).toBe(1);
    expect(parseRosterQuery({ page: "abc" }).page).toBe(1);
    expect(parseRosterQuery({ page: "3" }).page).toBe(3);
  });

  it("counts a range as one filter", () => {
    const filters = parseRosterQuery({
      r: "R5",
      furnaceFrom: "25",
      furnaceTo: "30",
      powerMin: "1M",
    });
    expect(activeFilterCount(filters)).toBe(3);
  });
});

describe("rosterQueryString", () => {
  it("round-trips through parseRosterQuery", () => {
    const filters = parseRosterQuery({
      q: "chief",
      r: "R5,R4",
      status: "active",
      furnaceFrom: "30",
      powerMin: "100M",
      page: "2",
    });
    const params = Object.fromEntries(new URLSearchParams(rosterQueryString(filters)));
    expect(parseRosterQuery(params)).toEqual(filters);
  });

  it("leaves out empty filters and page 1", () => {
    expect(rosterQueryString(parseRosterQuery({}))).toBe("");
    expect(rosterQueryString({ q: "a", page: 1 })).toBe("q=a");
  });
});
