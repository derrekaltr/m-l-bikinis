"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error("subscribe failed");
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p className="text-sm text-ink-soft" role="status">
        You&rsquo;re on the list. First look at every drop, straight from the
        studio.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        autoComplete="email"
        placeholder="your@email.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full border-b border-ink/30 bg-transparent px-1 py-2 text-sm text-ink placeholder:text-ink-soft/60 focus:border-honey-deep focus:outline-none"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="eyebrow shrink-0 border border-ink px-6 py-2.5 text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-50"
      >
        {status === "loading" ? "Joining…" : "Join the list"}
      </button>
      {status === "error" && (
        <p className="text-sm text-honey-deep" role="alert">
          Something went wrong — please try again.
        </p>
      )}
    </form>
  );
}
