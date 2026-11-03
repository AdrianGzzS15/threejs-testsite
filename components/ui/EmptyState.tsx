/** Dashed placeholder for a list with no results. `children` holds the recovery action. */
export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-6 rounded-[24px] border border-dashed border-ink-300 p-10">
      <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em]">{title}</h3>
      {children}
    </div>
  );
}
