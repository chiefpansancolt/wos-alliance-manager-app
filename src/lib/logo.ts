import type { Validation } from "@/i18n/validation";

export const MAX_LOGO_BYTES = 1024 * 1024;

type LogoType = "image/png" | "image/jpeg" | "image/svg+xml";

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];

const startsWith = (bytes: Uint8Array, signature: number[]) =>
  signature.every((byte, index) => bytes[index] === byte);

const ACTIVE_SVG_CONTENT = /<script|javascript:|\son[a-z]+\s*=|<foreignObject/i;

export type LogoCheck = { ok: true; type: LogoType } | { ok: false; error: string };

/** Checks the file's own bytes, not its name or the type the browser reported. */
export function checkLogo(bytes: Uint8Array, v: Validation): LogoCheck {
  if (bytes.byteLength === 0) return { ok: false, error: v("logoChoose") };
  if (bytes.byteLength > MAX_LOGO_BYTES) return { ok: false, error: v("logoTooBig") };
  if (startsWith(bytes, PNG)) return { ok: true, type: "image/png" };
  if (startsWith(bytes, JPEG)) return { ok: true, type: "image/jpeg" };

  const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes).trimStart();
  const looksLikeSvg =
    /^(<\?xml[\s\S]*?\?>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(text);
  if (!looksLikeSvg) return { ok: false, error: v("logoType") };
  if (ACTIVE_SVG_CONTENT.test(text)) {
    return { ok: false, error: v("logoScripts") };
  }
  return { ok: true, type: "image/svg+xml" };
}
