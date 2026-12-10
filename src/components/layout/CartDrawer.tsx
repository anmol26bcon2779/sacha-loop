"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  calculateShippingInr,
  formatInr,
  FREE_SHIPPING_THRESHOLD_INR,
} from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalInr,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const shippingInr = calculateShippingInr(cartSubtotalInr);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - cartSubtotalInr);
  const progressPct = Math.min(
    100,
    Math.round((cartSubtotalInr / FREE_SHIPPING_THRESHOLD_INR) * 100)
  );

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-[#393632]/40 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            aria-label="Shopping Bag"
            className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-[#F8F3E9] shadow-2xl border-l border-[#EAE0D2]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EAE0D2] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#641F25]" />
                <h2 className="font-serif text-2xl text-[#393632]">
                  Your Treasure Bag ({cartCount})
                </h2>
              </div>
              <button
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close bag"
                className="rounded-full p-2 text-[#635D56] hover:bg-[#EAE0D2] hover:text-[#393632] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="bg-[#EAE0D2]/55 px-6 py-3.5 border-b border-[#EAE0D2]">
                <p className="text-xs text-[#393632]">
                  {remainingForFree === 0 ? (
                    <span className="font-medium text-[#641F25]">
                      You have unlocked complimentary Pan-India shipping.
                    </span>
                  ) : (
                    <>
                      Add{" "}
                      <span className="font-semibold text-[#641F25]">
                        {formatInr(remainingForFree)}
                      </span>{" "}
                      more for complimentary shipping.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F8F3E9]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-[#641F25]"
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-10">
                  <div className="h-16 w-16 rounded-full bg-[#EAE0D2] flex items-center justify-center mb-4">
                    <ShoppingBag className="h-7 w-7 text-[#641F25]" strokeWidth={1.5} />
                  </div>
                  <p className="font-serif text-2xl text-[#393632]">
                    Your bag is quietly waiting
                  </p>
                  <p className="mt-2 text-sm text-[#635D56] max-w-xs">
                    Explore handmade crochet bags, forever flowers, and keepsake gifts stitched with love.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#641F25] px-6 py-3 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
                  >
                    Explore Treasures
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-5 border-b border-[#EAE0D2]/80 last:border-b-0"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EAE0D2]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="font-serif text-lg leading-snug text-[#393632] hover:text-[#641F25] line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#635D56] hover:text-[#641F25] p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#635D56] mt-0.5">
                          Shade: {item.selectedColor}
                        </p>
                        {item.customizationText && (
                          <p className="text-xs text-[#641F25] mt-0.5 italic truncate">
                            Note: &ldquo;{item.customizationText}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#D9B9B4] bg-[#FCF9F4]">
                          <button
                            onClick={() =>
                              updateCartQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#393632] hover:text-[#641F25]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-medium text-[#393632]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#393632] hover:text-[#641F25]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#393632]">
                          {formatInr(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#EAE0D2] bg-[#FCF9F4] px-6 py-5 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#635D56]">
                    <span>Subtotal</span>
                    <span>{formatInr(cartSubtotalInr)}</span>
                  </div>
                  <div className="flex justify-between text-[#635D56]">
                    <span>Estimated Shipping</span>
                    <span>{shippingInr === 0 ? "Complimentary" : formatInr(shippingInr)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#EAE0D2] font-semibold text-[#393632] text-base">
                    <span>Total</span>
                    <span className="text-[#641F25]">
                      {formatInr(cartSubtotalInr + shippingInr)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="flex items-center justify-center rounded-full border border-[#641F25] py-3 text-sm font-medium text-[#641F25] hover:bg-[#EAE0D2]/60 transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#641F25] py-3 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
                  >
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
