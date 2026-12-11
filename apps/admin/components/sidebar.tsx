"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/orders", label: "Orders" },
  { href: "/inventory", label: "Inventory" },
  { href: "/customers", label: "Customers" },
  { href: "/settings", label: "Settings" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-line bg-white print:hidden">
      <div className="px-5 pb-4 pt-6">
        <Link href="/" className="block">
          <span className="text-2xl font-semibold tracking-tight">
            Melly Girls<span className="text-honey">.</span>
          </span>
          <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
            Operations
          </span>
        </Link>
      </div>
      <nav aria-label="Main navigation" className="flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "block rounded-md bg-honey-soft px-3 py-2 text-sm font-semibold text-honey-dark"
                  : "block rounded-md px-3 py-2 text-sm font-medium text-ink-soft hover:bg-cream hover:text-ink"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-3">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-ink-soft hover:bg-cream hover:text-ink"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
