"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import type { CartItem, ProductDTO } from "@/lib/types";
import { formatInr } from "@/lib/format";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
}

interface ToastMessage {
  id: number;
  title: string;
  subtitle?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotalInr: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (
    product: ProductDTO,
    options?: {
      quantity?: number;
      selectedColor?: string;
      customizationText?: string;
      personalizationNotes?: string;
      openDrawer?: boolean;
    }
  ) => void;
  removeFromCart: (key: string) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  user: SessionUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  notify: (title: string, subtitle?: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "sacha_loop_cart_v1";
const WISHLIST_STORAGE_KEY = "sacha_loop_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((title: string, subtitle?: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, subtitle }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.user && Array.isArray(data.wishlist)) {
          setWishlistIds(data.wishlist.map((p: ProductDTO) => p.id));
        }
      }
    } catch {
      // ignore network error on initial load
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      const rawWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (rawWish) setWishlistIds(JSON.parse(rawWish));
    } catch {
      // ignore storage errors
    }
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
      } catch {
        // ignore
      }
    }
  }, [wishlistIds, user]);

  const addToCart = useCallback(
    (
      product: ProductDTO,
      options?: {
        quantity?: number;
        selectedColor?: string;
        customizationText?: string;
        personalizationNotes?: string;
        openDrawer?: boolean;
      }
    ) => {
      const quantity = options?.quantity ?? 1;
      const selectedColor =
        options?.selectedColor || product.colors[0]?.name || "Natural Ivory";
      const customizationText = options?.customizationText?.trim() || undefined;
      const personalizationNotes = options?.personalizationNotes?.trim() || undefined;

      const key = `${product.id}__${selectedColor}__${customizationText || ""}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? {
                  ...i,
                  quantity: Math.min(product.stock, i.quantity + quantity),
                  personalizationNotes:
                    personalizationNotes ?? i.personalizationNotes,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            image: product.images[0] || "/images/crochet/lace-cream.jpg",
            priceInr: product.priceInr,
            quantity: Math.min(product.stock, quantity),
            selectedColor,
            customizationText,
            personalizationNotes,
            maxStock: product.stock,
          },
        ];
      });

      notify(
        "Added to your Sacha Loop bag",
        `${product.name} · ${formatInr(product.priceInr)}`
      );

      if (options?.openDrawer) {
        setCartDrawerOpen(true);
      }
    },
    [notify]
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(item.maxStock, quantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const wasSaved = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        wasSaved ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (user) {
        try {
          await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
        } catch {
          // rollback if needed
        }
      }

      notify(wasSaved ? "Removed from Wishlist" : "Saved to your Wishlist");
    },
    [wishlistIds, user, notify]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalInr = cart.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotalInr,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        wishlistIds,
        toggleWishlist,
        user,
        authLoading,
        refreshUser,
        notify,
      }}
    >
      {children}

      {/* Animated Cart & Wishlist Confirmation Toasts */}
      <div
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#641F25] text-[#F8F3E9] px-4 py-3.5 shadow-lg border border-[#D9B9B4]/30"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8F3E9]/15 text-[#D9B9B4]">
                <Check className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-snug">{t.title}</p>
                {t.subtitle && (
                  <p className="text-xs text-[#EAE0D2]/85 truncate mt-0.5">
                    {t.subtitle}
                  </p>
                )}
              </div>
              <ShoppingBag className="h-4 w-4 text-[#D9B9B4] shrink-0" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
