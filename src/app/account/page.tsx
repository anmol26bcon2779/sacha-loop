"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatInr } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";
import { YarnLoader } from "@/components/motion/YarnAnimations";

interface OrderItemRow {
  id: string;
  productName: string;
  productSlug: string;
  productImage: string;
  quantity: number;
  unitPriceInr: number;
  selectedColor: string;
  customizationText: string | null;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  totalInr: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  shippingAddress: string;
  city: string;
  state: string;
  pinCode: string;
  items: OrderItemRow[];
}

interface AddressRow {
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

const ORDER_STEPS = ["PENDING", "CRAFTING", "PACKED", "SHIPPED", "DELIVERED"];

export default function AccountPage() {
  const { user, authLoading, refreshUser, notify } = useStore();
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [tab, setTab] = useState<"orders" | "wishlist" | "addresses" | "profile">(
    "orders"
  );

  // Auth form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Account data
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [wishlist, setWishlist] = useState<ProductDTO[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Profile edit
  const [profName, setProfName] = useState("");
  const [profPhone, setProfPhone] = useState("");

  // New Address form
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPin, setAddrPin] = useState("");

  const loadAccountData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setAddresses(data.addresses || []);
        setWishlist(data.wishlist || []);
        if (data.user) {
          setProfName(data.user.name);
          setProfPhone(data.user.phone || "");
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tab");
    if (t === "wishlist" || t === "orders" || t === "addresses" || t === "profile") {
      setTab(t);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAccountData();
    }
  }, [user, loadAccountData]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthErr("");
    setSubmitting(true);
    try {
      const endpoint =
        authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        authMode === "login"
          ? { email, password }
          : { name, email, phone: phone || undefined, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthErr(data.error || "Authentication failed");
      } else {
        await refreshUser();
        notify(
          authMode === "login" ? "Welcome back" : "Welcome to Sacha Loop",
          data.user?.name
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    notify("Signed out gently");
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profName, phone: profPhone }),
    });
    if (res.ok) {
      await refreshUser();
      notify("Profile updated");
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        fullName: addrName,
        phone: addrPhone,
        street: addrStreet,
        city: addrCity,
        state: addrState,
        pinCode: addrPin,
        isDefault: addresses.length === 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save address");
      return;
    }
    setAddrName("");
    setAddrPhone("");
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrPin("");
    await loadAccountData();
    notify("Address saved");
  }

  async function handleDeleteAddress(id: string) {
    await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAccountData();
    notify("Address removed");
  }

  async function handleCancelOrder(orderId: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      await loadAccountData();
      notify("Order cancelled");
    } else {
      const data = await res.json();
      notify(data.error || "Cannot cancel this order");
    }
  }

  if (authLoading) {
    return <YarnLoader label="Opening your studio journal..." />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:py-20">
        <div className="rounded-[2.5rem] bg-[#FCF9F4] border border-[#EAE0D2] p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium text-center">
            Sacha Loop Account
          </p>
          <h1 className="mt-2 font-serif text-4xl text-center text-[#393632]">
            {authMode === "login" ? "Welcome Back" : "Join Our Little World"}
          </h1>

          <div className="mt-6 grid grid-cols-2 rounded-full bg-[#EAE0D2]/70 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthErr("");
              }}
              className={`rounded-full py-2 text-xs font-medium transition-colors ${
                authMode === "login"
                  ? "bg-[#641F25] text-[#F8F3E9]"
                  : "text-[#393632]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthErr("");
              }}
              className={`rounded-full py-2 text-xs font-medium transition-colors ${
                authMode === "register"
                  ? "bg-[#641F25] text-[#F8F3E9]"
                  : "text-[#393632]"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {authMode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#393632] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#393632] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98112 45890"
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            {authErr && <p className="text-xs text-red-700">{authErr}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#641F25] py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? "Please wait..."
                : authMode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          {authMode === "login" && (
            <div className="mt-6 rounded-2xl bg-[#EAE0D2]/60 p-4 text-xs text-[#635D56] space-y-1">
              <p className="font-semibold text-[#393632]">Demo Customer Login:</p>
              <p>Email: ananya@example.com · Password: SachaLove@2026</p>
              <p className="pt-1">
                Atelier Admin?{" "}
                <Link href="/admin" className="text-[#641F25] underline">
                  Go to Admin Portal
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#EAE0D2]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
            Customer Studio
          </p>
          <h1 className="mt-1 font-serif text-4xl text-[#393632]">
            Hello, {user.name}
          </h1>
          <p className="text-sm text-[#635D56]">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-[#641F25] px-5 py-2.5 text-xs font-medium text-[#F8F3E9]"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9B9B4] bg-[#FCF9F4] px-5 py-2.5 text-xs font-medium text-[#641F25] hover:bg-[#EAE0D2]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2.5">
        {[
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "wishlist", label: `Wishlist (${wishlist.length})`, icon: Heart },
          { id: "addresses", label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: "profile", label: "Profile", icon: UserIcon },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() =>
                setTab(item.id as "orders" | "wishlist" | "addresses" | "profile")
              }
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#641F25] text-[#F8F3E9]"
                  : "bg-[#FCF9F4] border border-[#EAE0D2] text-[#393632] hover:border-[#641F25]/40"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loadingData ? (
        <YarnLoader label="Loading your treasures..." />
      ) : (
        <div className="mt-8">
          {/* ORDERS TAB */}
          {tab === "orders" && (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-12 text-center">
                  <p className="font-serif text-2xl text-[#393632]">
                    No orders yet
                  </p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block rounded-full bg-[#641F25] px-6 py-2.5 text-xs font-medium text-[#F8F3E9]"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const stepIndex = ORDER_STEPS.indexOf(order.status);
                  return (
                    <div
                      key={order.id}
                      className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-7 space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EAE0D2]">
                        <div>
                          <p className="font-serif text-2xl text-[#641F25]">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-[#635D56]">
                            Placed on{" "}
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            · {order.paymentMethod} ({order.paymentStatus})
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-[#EAE0D2] px-3.5 py-1 text-xs font-semibold text-[#641F25]">
                            {order.status}
                          </span>
                          <span className="text-base font-semibold text-[#393632]">
                            {formatInr(order.totalInr)}
                          </span>
                        </div>
                      </div>

                      {/* Order Tracking Stepper */}
                      {order.status !== "CANCELLED" && (
                        <div className="grid grid-cols-5 gap-2 text-center text-[10px] sm:text-xs">
                          {ORDER_STEPS.map((step, idx) => {
                            const reached = stepIndex >= idx;
                            return (
                              <div key={step} className="space-y-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    reached ? "bg-[#641F25]" : "bg-[#EAE0D2]"
                                  }`}
                                />
                                <span
                                  className={
                                    reached
                                      ? "text-[#641F25] font-medium"
                                      : "text-[#635D56]/70"
                                  }
                                >
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Items */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3">
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-14 w-12 rounded-xl object-cover bg-[#EAE0D2]"
                            />
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/products/${item.productSlug}`}
                                className="text-sm font-medium text-[#393632] hover:text-[#641F25] truncate block"
                              >
                                {item.productName}
                              </Link>
                              <p className="text-xs text-[#635D56]">
                                {item.selectedColor} × {item.quantity} ·{" "}
                                {formatInr(item.unitPriceInr)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAE0D2] text-xs text-[#635D56]">
                        <span>
                          Shipping to: {order.shippingAddress}, {order.city} (
                          {order.pinCode})
                        </span>
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/order-confirmation/${order.orderNumber}`}
                            className="text-[#641F25] underline"
                          >
                            View Receipt
                          </Link>
                          {order.status === "PENDING" && (
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="text-red-700 hover:underline"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {tab === "wishlist" && (
            <div>
              {wishlist.length === 0 ? (
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-12 text-center">
                  <p className="font-serif text-2xl text-[#393632]">
                    Your wishlist is empty
                  </p>
                  <p className="mt-2 text-sm text-[#635D56]">
                    Tap the heart icon on any crochet piece to save it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlist.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {tab === "addresses" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 flex justify-between items-start gap-4"
                  >
                    <div className="text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#393632]">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="rounded-full bg-[#EAE0D2] px-2.5 py-0.5 text-[10px] text-[#641F25] font-medium">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[#393632]">{addr.fullName}</p>
                      <p className="text-[#635D56]">{addr.street}</p>
                      <p className="text-[#635D56]">
                        {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                      <p className="text-[#635D56] mt-1">{addr.phone}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#635D56] hover:text-red-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="lg:col-span-6 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-7 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#393632] flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#641F25]" />
                  Add Delivery Address
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (Home / Studio)"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient Name"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Mobile Number"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder="Street, House/Flat No., Landmark"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    placeholder="PIN Code"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#641F25] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F3E9]"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {/* PROFILE TAB */}
          {tab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-lg rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#393632]">
                Profile Information
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#641F25] px-7 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F3E9]"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
