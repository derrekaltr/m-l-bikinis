"use server";

// All mutations go through server actions (consistent choice over route
// handlers): auth, fulfillment flow, and inventory adjustments.

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getAdminPassword,
} from "@/lib/auth";
import {
  adjustInventory,
  fulfillOrder,
  getShippingRates,
  purchaseLabel,
} from "@/lib/data";
import type { PurchasedLabel, ShippingRate } from "@/lib/types";

export type ActionResult<T> = ({ ok: true } & T) | { ok: false; error: string };

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong";
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function loginAction(formData: FormData): Promise<void> {
  const password = formData.get("password");
  const nextRaw = formData.get("next");
  // Only allow internal redirect targets.
  const next =
    typeof nextRaw === "string" && nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";

  if (typeof password !== "string" || password !== getAdminPassword()) {
    redirect(`/login?error=1${next !== "/" ? `&next=${encodeURIComponent(next)}` : ""}`);
  }

  const token = await createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/login");
}

// ─── Fulfillment flow ─────────────────────────────────────────────────────────

function orderPath(orderId: string): string {
  return `/orders/${encodeURIComponent(orderId)}`;
}

export async function getRatesAction(orderId: string): Promise<ActionResult<{ rates: ShippingRate[] }>> {
  try {
    const rates = await getShippingRates(orderId);
    return { ok: true, rates };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

export async function buyLabelAction(
  orderId: string,
  rateId: string,
): Promise<ActionResult<{ label: PurchasedLabel }>> {
  try {
    const label = await purchaseLabel(orderId, rateId);
    revalidatePath(orderPath(orderId));
    return { ok: true, label };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

export async function markFulfilledAction(orderId: string): Promise<ActionResult<Record<never, never>>> {
  try {
    await fulfillOrder(orderId);
    revalidatePath("/");
    revalidatePath("/orders");
    revalidatePath(orderPath(orderId));
    revalidatePath("/inventory");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export async function adjustInventoryAction(
  inventoryItemId: string,
  delta: number,
): Promise<ActionResult<Record<never, never>>> {
  if (!Number.isInteger(delta) || Math.abs(delta) > 1000) {
    return { ok: false, error: "Invalid adjustment" };
  }
  try {
    await adjustInventory(inventoryItemId, delta);
    revalidatePath("/inventory");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err) };
  }
}
