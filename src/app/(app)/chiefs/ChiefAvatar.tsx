export function ChiefAvatar({
  url,
  name,
  size = 32,
}: {
  url: string | null;
  name: string;
  size?: number;
}) {
  const box = { width: size, height: size };
  if (!url) {
    return (
      <span
        aria-hidden="true"
        className="flex flex-none items-center justify-center rounded-full bg-subtle font-semibold text-muted"
        style={{ ...box, fontSize: size * 0.4 }}
      >
        {Array.from(name)[0]?.toUpperCase()}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a remote game avatar, so next/image would only add a resize step
    <img
      src={url}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="flex-none rounded-full bg-subtle object-cover"
      style={box}
    />
  );
}
