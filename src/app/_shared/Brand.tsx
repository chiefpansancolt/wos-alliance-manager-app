import { PRODUCT_NAME } from "@/lib/brand";

/** The mark used until a site uploads its own logo. The same artwork is the browser tab icon. */
function DefaultLogo() {
  return (
    <svg
      viewBox="4.5 2.5 23 26"
      aria-hidden="true"
      className="size-8 text-accent"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M16 4l9.5 3.2V15c0 5.4-3.9 9.2-9.5 11.8C10.4 24.2 6.5 20.4 6.5 15V7.2z"
        strokeWidth="1.8"
      />
      <path d="M16 9.5v11M10.5 12.75l11 6.5M10.5 19.25l11-6.5" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Brand({
  logoVersion,
  logoSrc,
}: {
  logoVersion?: number | null;
  /** Overrides the saved logo, for previewing a file before it is saved. */
  logoSrc?: string | null;
}) {
  const src = logoSrc ?? (logoVersion ? `/logo?v=${logoVersion}` : null);

  return (
    <div className="flex items-center gap-2.5">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- the logo is a user upload, so next/image would only add a resize step
        <img src={src} alt="" className="size-8 rounded-md object-contain" />
      ) : (
        <DefaultLogo />
      )}
      <strong className="font-brand text-xl font-normal text-navy-fg">{PRODUCT_NAME}</strong>
    </div>
  );
}
