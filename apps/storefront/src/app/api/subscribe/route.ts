import { NextResponse } from "next/server";

/**
 * Newsletter signup stub. In production this would hand off to Klaviyo /
 * Shopify customer marketing consent; for now it validates and logs.
 */
export async function POST(request: Request) {
  let email: unknown;
  try {
    const body = (await request.json()) as { email?: unknown };
    email = body.email;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "A valid email is required" },
      { status: 400 },
    );
  }

  console.log(`[subscribe] new signup: ${email}`);
  return NextResponse.json({ ok: true });
}
