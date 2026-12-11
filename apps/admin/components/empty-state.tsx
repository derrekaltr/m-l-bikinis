export function EmptyState({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      {detail ? <p className="mt-1 text-sm text-ink-soft">{detail}</p> : null}
    </div>
  );
}
