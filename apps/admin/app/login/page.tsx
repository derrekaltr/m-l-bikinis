import type { Metadata } from "next";
import { loginAction } from "@/app/actions";
import { isMockMode } from "@/lib/data";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error, next } = await searchParams;
  const mock = isMockMode();

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="text-3xl font-semibold tracking-tight">
            Melly Girls<span className="text-honey">.</span>
          </span>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">Operations</p>
        </div>

        <form action={loginAction} className="rounded-lg border border-line bg-white p-6 shadow-sm">
          <h1 className="text-base font-semibold">Sign in</h1>
          <p className="mt-0.5 text-sm text-ink-soft">Enter the admin password to continue.</p>

          {error ? (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-inset ring-red-200">
              Incorrect password. Try again.
            </p>
          ) : null}

          <div className="mt-4">
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              className="mt-1.5 block w-full rounded-md border border-line bg-cream px-3 py-2 text-sm outline-none transition-colors focus:border-honey focus:ring-2 focus:ring-honey/25"
            />
          </div>
          {next ? <input type="hidden" name="next" value={next} /> : null}

          <button
            type="submit"
            className="mt-5 w-full rounded-md bg-honey px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-honey-dark"
          >
            Sign in
          </button>

          {mock ? (
            <p className="mt-4 rounded-md bg-honey-soft px-3 py-2 text-xs text-honey-dark">
              Demo mode: the password is <code className="font-semibold">mel-admin</code> (set{" "}
              <code>ADMIN_PASSWORD</code> to change it).
            </p>
          ) : null}
        </form>
      </div>
    </main>
  );
}
