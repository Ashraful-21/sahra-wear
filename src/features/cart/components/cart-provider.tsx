"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { CartDto } from "../lib/cart-server";
import {
  buildDemoCartDto,
  DEMO_COUPONS,
  readStoredDemoCart,
  writeStoredDemoCart,
} from "../lib/demo-cart";
import {
  validateCouponForSubtotal,
  type UaeEmirate,
} from "../lib/pricing";

interface CartContextValue {
  cart: CartDto | null;
  drawerOpen: boolean;
  loading: boolean;
  error: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: (emirate?: UaeEmirate) => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<boolean>;
  updateItemQty: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<string | null>;
  removeCoupon: () => Promise<void>;
  clearError: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function isDemoVariantId(variantId: string): boolean {
  return variantId.startsWith("dv-");
}

function isDemoItemId(itemId: string): boolean {
  return itemId.startsWith("demo-item-");
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartDto | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCart = useCallback(async (emirate: UaeEmirate = "DUBAI") => {
    try {
      const res = await fetch(`/api/cart?emirate=${emirate}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as CartDto;
        if (data.items.length > 0) {
          setCart(data);
          return;
        }
      }
    } catch {
      // Fall back to demo cart
    }

    const demoState = readStoredDemoCart();
    setCart(buildDemoCartDto(demoState, emirate));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/cart?emirate=DUBAI", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<CartDto>) : null))
      .then((data) => {
        if (data && data.items.length > 0) {
          setCart(data);
          return;
        }
        const demoState = readStoredDemoCart();
        if (demoState.items.length > 0) {
          setCart(buildDemoCartDto(demoState, "DUBAI"));
        } else if (data) {
          setCart(data);
        }
      })
      .catch(() => {
        const demoState = readStoredDemoCart();
        setCart(buildDemoCartDto(demoState, "DUBAI"));
      });
    return () => controller.abort();
  }, []);

  const addItem = useCallback(async (variantId: string, quantity = 1) => {
    setLoading(true);
    setError(null);

    const applyDemoAdd = () => {
      const state = readStoredDemoCart();
      const existing = state.items.find((i) => i.variantId === variantId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ variantId, quantity });
      }
      writeStoredDemoCart(state);
      const nextCart = buildDemoCartDto(state);
      setCart(nextCart);
      setDrawerOpen(true);
      return true;
    };

    if (isDemoVariantId(variantId)) {
      setLoading(false);
      return applyDemoAdd();
    }

    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, quantity }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Unable to add item.");
        return false;
      }
      const data = (await res.json()) as CartDto;
      setCart(data);
      setDrawerOpen(true);
      return true;
    } catch {
      return applyDemoAdd();
    } finally {
      setLoading(false);
    }
  }, []);

  const updateItemQty = useCallback(
    async (itemId: string, quantity: number) => {
      setLoading(true);
      setError(null);

      if (isDemoItemId(itemId)) {
        const variantId = itemId.replace("demo-item-", "");
        const state = readStoredDemoCart();
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.variantId !== variantId);
        } else {
          const target = state.items.find((i) => i.variantId === variantId);
          if (target) target.quantity = quantity;
        }
        writeStoredDemoCart(state);
        setCart(buildDemoCartDto(state));
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/cart/items", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        });
        const data = (await res.json()) as CartDto & { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Unable to update quantity.");
          return;
        }
        setCart(data);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const removeItem = useCallback(async (itemId: string) => {
    setLoading(true);
    setError(null);

    if (isDemoItemId(itemId)) {
      const variantId = itemId.replace("demo-item-", "");
      const state = readStoredDemoCart();
      state.items = state.items.filter((i) => i.variantId !== variantId);
      writeStoredDemoCart(state);
      setCart(buildDemoCartDto(state));
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/cart/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      if (res.ok) {
        setCart((await res.json()) as CartDto);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const applyCoupon = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    const normalized = code.trim().toUpperCase();

    if (!cart?.id || cart.id === "demo-cart") {
      const state = readStoredDemoCart();
      const coupon = DEMO_COUPONS.find((c) => c.code === normalized);
      if (!coupon) {
        setLoading(false);
        return "Coupon not found. Try WELCOME10.";
      }
      const preview = buildDemoCartDto({ ...state, couponCode: null });
      const check = validateCouponForSubtotal(
        coupon,
        preview.totals.subtotalFils,
      );
      if (!check.valid) {
        setLoading(false);
        return check.error ?? "Coupon cannot be applied.";
      }
      state.couponCode = coupon.code;
      writeStoredDemoCart(state);
      setCart(buildDemoCartDto(state));
      setLoading(false);
      return null;
    }

    try {
      const res = await fetch("/api/cart/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: normalized }),
      });
      const data = (await res.json()) as CartDto & { error?: string };
      if (!res.ok) {
        return data.error ?? "Invalid coupon code.";
      }
      setCart(data);
      return null;
    } catch {
      return "Unable to apply coupon.";
    } finally {
      setLoading(false);
    }
  }, [cart]);

  const removeCoupon = useCallback(async () => {
    setLoading(true);
    if (!cart?.id || cart.id === "demo-cart") {
      const state = readStoredDemoCart();
      state.couponCode = null;
      writeStoredDemoCart(state);
      setCart(buildDemoCartDto(state));
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/cart/coupon", { method: "DELETE" });
      if (res.ok) {
        setCart((await res.json()) as CartDto);
      }
    } finally {
      setLoading(false);
    }
  }, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        loading,
        error,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        refreshCart,
        addItem,
        updateItemQty,
        removeItem,
        applyCoupon,
        removeCoupon,
        clearError: () => setError(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
