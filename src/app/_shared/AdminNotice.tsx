export function AdminNotice() {
  return (
    <div className="rounded-md border border-dashed border-muted bg-surface px-3.5 py-2.5 text-[13px] text-muted">
      <strong className="text-fg">Admin only.</strong> Other leadership cannot see or open this
      page.
    </div>
  );
}
