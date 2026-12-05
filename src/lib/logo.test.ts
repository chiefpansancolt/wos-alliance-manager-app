import { describe, expect, it } from "vitest";
import { englishValidation } from "@/i18n/testing";
import { MAX_LOGO_BYTES, checkLogo as checkLogoWith } from "./logo";

const checkLogo = (bytes: Uint8Array) => checkLogoWith(bytes, englishValidation);

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

describe("checkLogo", () => {
  it("recognizes PNG and JPEG by their first bytes", () => {
    expect(checkLogo(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2))).toEqual({
      ok: true,
      type: "image/png",
    });
    expect(checkLogo(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0))).toEqual({
      ok: true,
      type: "image/jpeg",
    });
  });

  it("accepts a plain SVG", () => {
    const svg = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>';
    expect(checkLogo(text(svg))).toEqual({ ok: true, type: "image/svg+xml" });
  });

  it("rejects an SVG with a script or event handler", () => {
    expect(checkLogo(text("<svg><script>alert(1)</script></svg>")).ok).toBe(false);
    expect(checkLogo(text('<svg onload="alert(1)"></svg>')).ok).toBe(false);
    expect(checkLogo(text('<svg><a href="javascript:alert(1)"/></svg>')).ok).toBe(false);
  });

  it("rejects other files, even with an image name", () => {
    expect(checkLogo(text("%PDF-1.4 not an image")).ok).toBe(false);
    expect(checkLogo(text("<html><body>hi</body></html>")).ok).toBe(false);
  });

  it("rejects empty and oversized files", () => {
    expect(checkLogo(new Uint8Array(0)).ok).toBe(false);
    const big = new Uint8Array(MAX_LOGO_BYTES + 1);
    big.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(checkLogo(big)).toEqual({ ok: false, error: "The image is larger than 1 MB." });
  });
});
