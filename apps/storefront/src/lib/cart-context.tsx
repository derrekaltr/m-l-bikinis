"use client";

/**
 * Client cart store, persisted to localStorage ("mel-cart").
 * In mock mode this IS the cart; with real Shopify the same lines are sent
 * to /api/checkout, which creates a Shopify cart and returns checkoutUrl.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine } from "./types";

const STORAGE_KEY = "mel-cart";

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** False until the cart has hydrated from localStorage. */
  ready: boolean;
  addLine: (line: CartLine) => void;
  updateQuantity: (merchandiseId: string, quantity: number) => void;
  removeLine: (merchandiseId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CartLine[];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage unavailable (private mode etc.) — cart stays in memory.
    }
  }, [lines, ready]);

  const addLine = useCallback((line: CartLine) => {
    setLines((previous) => {
      const existing = previous.find(
        (item) => item.merchandiseId === line.merchandiseId,
      );
      if (existing) {
        return previous.map((item) =>
          item.merchandiseId === line.merchandiseId
            ? { ...item, quantity: item.quantity + line.quantity }
            : item,
        );
      }
      return [...previous, line];
    });
  }, []);

  const updateQuantity = useCallback(
    (merchandiseId: string, quantity: number) => {
      setLines((previous) =>
        quantity <= 0
          ? previous.filter((item) => item.merchandiseId !== merchandiseId)
          : previous.map((item) =>
              item.merchandiseId === merchandiseId
                ? { ...item, quantity }
                : item,
            ),
      );
    },
    [],
  );

  const removeLine = useCallback((merchandiseId: string) => {
    setLines((previous) =>
      previous.filter((item) => item.merchandiseId !== merchandiseId),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotal = lines.reduce(
      (total, line) =>
        total + Number.parseFloat(line.price.amount) * line.quantity,
      0,
    );
    return {
      lines,
      count,
      subtotal,
      ready,
      addLine,
      updateQuantity,
      removeLine,
      clear,
    };
  }, [lines, ready, addLine, updateQuantity, removeLine, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
