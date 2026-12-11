import Link from "next/link";

export function MockBanner() {
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-6 py-1.5 text-center text-xs font-medium text-amber-900 print:hidden">
      Demo data —{" "}
      <Link href="/settings" className="underline decoration-amber-400 underline-offset-2 hover:text-amber-700">
        connect Shopify in Settings
      </Link>
    </div>
  );
}
