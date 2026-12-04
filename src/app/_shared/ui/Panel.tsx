import clsx from "clsx";

type PanelProps = React.HTMLAttributes<HTMLElement> & { as?: "div" | "section" | "ul" | "li" };

/** A bordered surface. Use it for cards, tables, and form containers. */
export function Panel({ as: Tag = "div", className, ...rest }: PanelProps) {
  return (
    <Tag
      className={clsx("rounded-lg border border-line bg-surface", className)}
      {...(rest as object)}
    />
  );
}
