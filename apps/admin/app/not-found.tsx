import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-2xl font-semibold tracking-tight">
        Melly Girls<span className="text-honey">.</span>
      </p>
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="text-sm text-ink-soft">That order or page doesn&rsquo;t exist (or was removed).</p>
      <Link
        href="/"
        className="mt-2 rounded-md bg-honey px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-honey-dark"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
