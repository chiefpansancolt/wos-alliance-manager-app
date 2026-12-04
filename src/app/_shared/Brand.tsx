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
        <div aria-hidden="true" className="size-8 rounded-md border-2 border-accent" />
      )}
      <strong className="font-brand text-xl font-normal text-navy-fg">Alliance Tracker</strong>
    </div>
  );
}
