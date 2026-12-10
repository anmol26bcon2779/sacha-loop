"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CreditCard,
  Lock,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { calculateShippingInr, formatInr } from "@/lib/format";

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({
  razorpayConfigured,
  initialCoupon = "",
}: {
  razorpayConfigured: boolean;
  initialCoupon?: string;
}) {
  const router = useRouter();
  const { cart, cartSubtotalInr, clearCart, user, notify } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "RAZORPAY">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name);
    setCustomerEmail((prev) => prev || user.email);
    if (user.phone) setCustomerPhone((prev) => prev || user.phone || "");

    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.addresses?.length) {
          setSavedAddresses(data.addresses);
          const def =
            data.addresses.find((a: SavedAddress) => a.isDefault) ||
            data.addresses[0];
          if (def) {
            setCustomerName((p) => p || def.fullName);
            setCustomerPhone((p) => p || def.phone);
            setShippingAddress((p) => p || def.street);
            setCity((p) => p || def.city);
            setState((p) => p || def.state);
            setPinCode((p) => p || def.pinCode);
          }
        }
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (initialCoupon && cartSubtotalInr > 0 && !appliedCoupon) {
      validateCoupon(initialCoupon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCoupon, cartSubtotalInr]);

  async function validateCoupon(codeToTest: string) {
    setCouponMsg("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: codeToTest.trim(),
        subtotalInr: cartSubtotalInr,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponMsg(data.error || "Invalid coupon");
    } else {
      setAppliedCoupon({ code: data.code, discountInr: data.discountInr });
      setCouponMsg(`Applied ${data.code} (−${formatInr(data.discountInr)})`);
    }
  }

  const shippingInr = calculateShippingInr(cartSubtotalInr);
  const discountInr = appliedCoupon?.discountInr ?? 0;
  const finalTotalInr = Math.max(0, cartSubtotalInr - discountInr + shippingInr);

  function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    if (paymentMethod === "RAZORPAY" && !razorpayConfigured) {
      setError(
        "Online payment gateway credentials are not configured on this server. Please select Cash on Delivery."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          city,
          state,
          pinCode,
          orderNotes,
          couponCode: appliedCoupon?.code,
          paymentMethod,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
            customizationText: item.customizationText,
            personalizationNotes: item.personalizationNotes,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to place order.");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "COD") {
        clearCart();
        notify("Order confirmed!", `Order ${data.order.orderNumber}`);
        router.push(`/order-confirmation/${data.order.orderNumber}`);
        return;
      }

      // Online Razorpay Flow
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Could not load Razorpay checkout SDK. Please try Cash on Delivery.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.razorpayOrder.amount,
        currency: "INR",
        name: "Sacha Loop",
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrder.id,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#641F25" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (verifyRes.ok) {
            clearCart();
            router.push(`/order-confirmation/${data.order.orderNumber}`);
          } else {
            setError("Payment verification failed. Contact studio support.");
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch {
      setError("Network error while placing your order.");
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#641F25] mb-4" strokeWidth={1.5} />
        <h1 className="font-serif text-4xl text-[#393632]">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[#635D56]">
          Add handmade crochet treasures to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#641F25] px-7 py-3 text-sm font-medium text-[#F8F3E9]"
        >
          Browse Shop
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
          Sacha Loop Checkout
        </p>
        <h1 className="mt-1 font-serif text-4xl sm:text-5xl text-[#393632]">
          Delivery &amp; Payment
        </h1>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        {/* Left: Delivery & Payment Form */}
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Address Quick Picker */}
          {savedAddresses.length > 0 && (
            <div className="rounded-3xl bg-[#EAE0D2]/50 border border-[#D9B9B4] p-5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#641F25] font-medium mb-3">
                Saved Delivery Addresses
              </p>
              <div className="flex flex-wrap gap-2.5">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.fullName);
                      setCustomerPhone(addr.phone);
                      setShippingAddress(addr.street);
                      setCity(addr.city);
                      setState(addr.state);
                      setPinCode(addr.pinCode);
                    }}
                    className="rounded-2xl bg-[#FCF9F4] border border-[#EAE0D2] hover:border-[#641F25] px-4 py-2 text-left text-xs"
                  >
                    <p className="font-semibold text-[#393632]">{addr.label}</p>
                    <p className="text-[#635D56] truncate max-w-52">
                      {addr.street}, {addr.city} ({addr.pinCode})
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Shipping Fields */}
          <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#393632]">
              Shipping Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98112 45890"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1.5">
                Complete Delivery Address *
              </label>
              <textarea
                rows={2}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House/Flat No., Street, Landmark"
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jaipur"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Rajasthan"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  pattern="\d{6}"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="302001"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1.5">
                Order / Gift Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Any special delivery or handwritten gift card note..."
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl text-[#393632]">
              Payment Selection
            </h2>

            <label
              className={`flex items-start gap-4 rounded-2xl border p-4 cursor-pointer transition-colors ${
                paymentMethod === "COD"
                  ? "border-[#641F25] bg-[#F8F3E9]"
                  : "border-[#EAE0D2] hover:border-[#D9B9B4]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
                className="mt-1 accent-[#641F25]"
              />
              <Banknote className="h-5 w-5 text-[#641F25] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#393632]">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-[#635D56] mt-0.5">
                  Pay smoothly via cash or UPI upon delivery of your handmade parcel.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-4 rounded-2xl border p-4 transition-colors ${
                !razorpayConfigured
                  ? "border-[#EAE0D2] bg-[#EAE0D2]/30 opacity-85 cursor-not-allowed"
                  : paymentMethod === "RAZORPAY"
                  ? "border-[#641F25] bg-[#F8F3E9] cursor-pointer"
                  : "border-[#EAE0D2] hover:border-[#D9B9B4] cursor-pointer"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                disabled={!razorpayConfigured}
                checked={paymentMethod === "RAZORPAY"}
                onChange={() => setPaymentMethod("RAZORPAY")}
                className="mt-1 accent-[#641F25]"
              />
              <CreditCard className="h-5 w-5 text-[#641F25] mt-0.5 shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#393632]">
                    Online Payment (Razorpay — UPI / Cards / Netbanking)
                  </p>
                  {!razorpayConfigured && (
                    <span className="rounded-full bg-[#EAE0D2] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#641F25]">
                      Credentials Pending
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#635D56] mt-0.5">
                  {razorpayConfigured
                    ? "Verified encrypted checkout via Razorpay."
                    : "Configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID in .env to enable live online payments."}
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Right: Summary & Place Order */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7 space-y-5">
            <h2 className="font-serif text-2xl text-[#393632]">
              Your Treasures ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item.key} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-14 rounded-xl object-cover bg-[#EAE0D2]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#393632] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#635D56]">
                      {item.selectedColor} × {item.quantity}
                    </p>
                    {item.customizationText && (
                      <p className="text-[11px] italic text-[#641F25] truncate">
                        &ldquo;{item.customizationText}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-medium text-[#393632]">
                    {formatInr(item.priceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-[#EAE0D2]">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="h-3.5 w-3.5 text-[#635D56] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code (e.g. SACHALOVE10)"
                    className="w-full rounded-full border border-[#EAE0D2] bg-[#F8F3E9] pl-8 pr-3 py-2 text-xs uppercase focus:border-[#641F25] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => couponCode.trim() && validateCoupon(couponCode)}
                  className="rounded-full border border-[#641F25] px-4 py-2 text-xs font-medium text-[#641F25] hover:bg-[#641F25] hover:text-[#F8F3E9] transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <p className="mt-1.5 text-xs text-[#641F25]">{couponMsg}</p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 text-sm border-t border-[#EAE0D2] pt-4">
              <div className="flex justify-between text-[#635D56]">
                <span>Subtotal</span>
                <span>{formatInr(cartSubtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-[#641F25]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>−{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#635D56]">
                <span>Shipping</span>
                <span>
                  {shippingInr === 0 ? "Complimentary" : formatInr(shippingInr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAE0D2] pt-3 text-lg font-semibold text-[#393632]">
                <span>Final Payable</span>
                <span className="text-[#641F25]">{formatInr(finalTotalInr)}</span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#641F25] py-4 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] disabled:opacity-60 transition-colors"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? "Confirming Order..."
                : paymentMethod === "COD"
                ? `Place Order · ${formatInr(finalTotalInr)}`
                : `Pay ${formatInr(finalTotalInr)}`}
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  );
}
