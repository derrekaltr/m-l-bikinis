import Link from "next/link";

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  href?: string;
  alert?: boolean;
}

export function KpiCard({ label, value, hint, href, alert }: KpiCardProps) {
  const body = (
    <div className="rounded-lg border border-line bg-white p-4 transition-colors hover:border-honey/50">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</p>
      <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${alert ? "text-red-700" : "text-ink"}`}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}
