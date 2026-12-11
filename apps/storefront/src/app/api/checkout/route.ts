import { NextResponse } from "next/server";
import { createCheckout, type CheckoutLineInput } from "@/lib/shopify";

interface CheckoutRequestBody {
  lines?: Array<{ merchandiseId?: unknown; quantity?: unknown }>;
}

export async function POST(request: Request) {
  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const lines: CheckoutLineInput[] = (body.lines ?? [])
    .filter(
      (line): line is { merchandiseId: string; quantity: number } =>
        typeof line.merchandiseId === "string" &&
        typeof line.quantity === "number" &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0,
    )
    .map((line) => ({
      merchandiseId: line.merchandiseId,
      quantity: line.quantity,
    }));

  if (lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  try {
    const checkout = await createCheckout(lines);
    return NextResponse.json(checkout);
  } catch (error) {
    console.error("[checkout] cartCreate failed", error);
    return NextResponse.json(
      { error: "Checkout could not be created" },
      { status: 502 },
    );
  }
}
