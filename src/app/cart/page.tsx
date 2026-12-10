"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  calculateShippingInr,
  formatInr,
  FREE_SHIPPING_THRESHOLD_INR,
} from "@/lib/format";

export default function CartPage() {
  const { cart, cartSubtotalInr, updateCartQuantity, removeFromCart, notify } =
    useStore();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const shippingInr = calculateShippingInr(cartSubtotalInr);
  const discountInr = appliedCoupon?.discountInr ?? 0;
  const totalInr = Math.max(0, cartSubtotalInr - discountInr + shippingInr);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalInr: cartSubtotalInr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.code, discountInr: data.discountInr });
        notify(`Coupon ${data.code} applied`, `Saved ${formatInr(data.discountInr)}`);
      }
    } finally {
      setValidatingCoupon(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto h-20 w-20 rounded-full bg-[#EAE0D2] flex items-center justify-center mb-6">
          <ShoppingBag className="h-8 w-8 text-[#641F25]" strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-4xl text-[#393632]">
          Your Sacha Loop Bag is Empty
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#635D56] max-w-md mx-auto">
          Each piece is stitched slowly in small batches. Browse our handmade totes, forever roses, and cozy plushies to fill your bag.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#641F25] px-8 py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
        >
          Explore Collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-4xl sm:text-5xl text-[#393632] mb-10">
        Your Shopping Bag
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.key}
              className="flex flex-col sm:flex-row gap-5 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="h-32 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#EAE0D2]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-2xl text-[#393632] hover:text-[#641F25]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#635D56] mt-1">
                      Yarn Palette: {item.selectedColor}
                    </p>
                    {item.customizationText && (
                      <p className="text-xs text-[#641F25] mt-1 italic">
                        Custom text: &ldquo;{item.customizationText}&rdquo;
                      </p>
                    )}
                    {item.personalizationNotes && (
                      <p className="text-xs text-[#635D56] mt-0.5">
                        Instructions: {item.personalizationNotes}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="p-2 text-[#635D56] hover:text-[#641F25]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-[#D9B9B4] bg-[#F8F3E9]">
                    <button
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="p-2 text-[#393632] hover:text-[#641F25]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3.5 text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="p-2 text-[#393632] hover:text-[#641F25]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-semibold text-[#641F25]">
                      {formatInr(item.priceInr * item.quantity)}
                    </p>
                    <p className="text-[11px] text-[#635D56]">
                      {formatInr(item.priceInr)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7 space-y-6">
            <h2 className="font-serif text-2xl text-[#393632]">Order Summary</h2>

            {/* Coupon Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#635D56]">
                Have a Coupon?
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="h-3.5 w-3.5 text-[#635D56] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SACHALOVE10"
                    className="w-full rounded-full border border-[#EAE0D2] bg-[#F8F3E9] pl-9 pr-3 py-2.5 text-xs uppercase focus:border-[#641F25] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="rounded-full border border-[#641F25] px-4 py-2 text-xs font-medium text-[#641F25] hover:bg-[#641F25] hover:text-[#F8F3E9] transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="text-xs text-red-700">{couponError}</p>
              )}
              {appliedCoupon && (
                <p className="text-xs text-[#641F25] font-medium">
                  Applied {appliedCoupon.code}: −{formatInr(appliedCoupon.discountInr)}
                </p>
              )}
            </form>

            {/* Totals */}
            <div className="space-y-2.5 text-sm border-t border-[#EAE0D2] pt-4">
              <div className="flex justify-between text-[#635D56]">
                <span>Subtotal</span>
                <span>{formatInr(cartSubtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-[#641F25]">
                  <span>Coupon Discount</span>
                  <span>−{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#635D56]">
                <span>Shipping</span>
                <span>
                  {shippingInr === 0 ? "Complimentary" : formatInr(shippingInr)}
                </span>
              </div>
              {cartSubtotalInr < FREE_SHIPPING_THRESHOLD_INR && (
                <p className="text-[11px] text-[#635D56]">
                  Add {formatInr(FREE_SHIPPING_THRESHOLD_INR - cartSubtotalInr)} more for free shipping.
                </p>
              )}
              <div className="flex justify-between border-t border-[#EAE0D2] pt-3 text-base font-semibold text-[#393632]">
                <span>Payable Total</span>
                <span className="text-[#641F25]">{formatInr(totalInr)}</span>
              </div>
            </div>

            <motion.div whileTap={{ scale: 0.98 }}>
              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#641F25] py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
