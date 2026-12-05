import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("keeps a same-site path with its query", () => {
    expect(safeNextPath("/events/4?tab=slots")).toBe("/events/4?tab=slots");
  });

  it("falls back for a missing value", () => {
    expect(safeNextPath(undefined)).toBe("/");
    expect(safeNextPath("")).toBe("/");
  });

  it("rejects other-site and protocol-relative targets", () => {
    expect(safeNextPath("https://evil.example")).toBe("/");
    expect(safeNextPath("//evil.example")).toBe("/");
    expect(safeNextPath("/\\evil.example")).toBe("/");
    expect(safeNextPath("javascript:alert(1)")).toBe("/");
  });

  it("rejects control characters that a browser removes from a URL", () => {
    expect(safeNextPath("/\t/evil.example")).toBe("/");
    expect(safeNextPath("/\n/evil.example")).toBe("/");
    expect(safeNextPath("/\r/evil.example")).toBe("/");
    expect(safeNextPath("/\\\t/evil.example")).toBe("/");
    expect(safeNextPath("/events/\u0000")).toBe("/");
  });

  it("still keeps an encoded path", () => {
    expect(safeNextPath("/chiefs?q=a%20b")).toBe("/chiefs?q=a%20b");
  });

  it("does not loop back to the sign-in page", () => {
    expect(safeNextPath("/login")).toBe("/");
    expect(safeNextPath("/login?next=/chiefs")).toBe("/");
  });
});
