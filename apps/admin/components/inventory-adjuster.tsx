"use client";

import { useState, useTransition } from "react";
import { adjustInventoryAction } from "@/app/actions";

interface InventoryAdjusterProps {
  inventoryItemId: string;
  variantLabel: string;
  inventory: number;
}

export function InventoryAdjuster({ inventoryItemId, variantLabel, inventory }: InventoryAdjusterProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const adjust = (delta: number) => {
    setError(null);
    startTransition(async () => {
      const result = await adjustInventoryAction(inventoryItemId, delta);
      if (!result.ok) setError(result.error);
    });
  };

  const btn =
    "flex h-7 w-7 items-center justify-center rounded-md border border-line bg-white text-sm font-semibold text-ink transition-colors hover:border-honey hover:text-honey-dark disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex items-center justify-end gap-1.5">
      {error ? (
        <span role="alert" className="mr-2 text-xs text-red-700">
          {error}
        </span>
      ) : null}
      <button
        type="button"
        onClick={() => adjust(-1)}
        disabled={pending || inventory <= 0}
        aria-label={`Decrease stock for ${variantLabel}`}
        className={btn}
      >
        −
      </button>
      <button
        type="button"
        onClick={() => adjust(1)}
        disabled={pending}
        aria-label={`Increase stock for ${variantLabel}`}
        className={btn}
      >
        +
      </button>
    </div>
  );
}
