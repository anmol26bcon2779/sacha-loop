"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Edit3,
  FolderPlus,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { formatInr } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";
import { YarnLoader } from "@/components/motion/YarnAnimations";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  _count?: { products: number };
}

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pinCode: string;
  orderNotes: string | null;
  totalInr: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    selectedColor: string;
    customizationText: string | null;
  }[];
}

interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  orders: {
    id: string;
    orderNumber: string;
    totalInr: number;
    status: string;
    createdAt: string;
  }[];
}

interface AnalyticsData {
  metrics: {
    totalOrders: number;
    activeOrdersCount: number;
    totalRevenueInr: number;
    customerCount: number;
    lowStockCount: number;
  };
  recentOrders: AdminOrderRow[];
  allOrders: AdminOrderRow[];
  bestsellers: ProductDTO[];
  lowStockProducts: ProductDTO[];
  customers: AdminCustomerRow[];
}

const STATUS_OPTIONS = [
  "PENDING",
  "CRAFTING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminClient() {
  const { user, authLoading, refreshUser, notify } = useStore();
  const [tab, setTab] = useState<"analytics" | "products" | "orders" | "customers">(
    "analytics"
  );

  // Admin Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Admin Data
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(false);

  // Product Form Modal
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("1499");
  const [pCompare, setPCompare] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pDimensions, setPDimensions] = useState("24 cm × 18 cm");
  const [pMaterial, setPMaterial] = useState("100% Combed Organic Cotton Yarn");
  const [pDelivery, setPDelivery] = useState("Handcrafted to order · 4–6 business days");
  const [pDescription, setPDescription] = useState("");
  const [pStoryNote, setPStoryNote] = useState("");
  const [pImages, setPImages] = useState<string[]>(["/images/crochet/lace-cream.jpg"]);
  const [pNewImgUrl, setPNewImgUrl] = useState("");
  const [pColorName, setPColorName] = useState("Warm Ivory");
  const [pColorHex, setPColorHex] = useState("#F8F3E9");
  const [pFeatured, setPFeatured] = useState(false);
  const [pBestseller, setPBestseller] = useState(false);
  const [pCustomizable, setPCustomizable] = useState(false);
  const [pCustomPrompt, setPCustomPrompt] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category Form
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const isAdmin = user?.role === "ADMIN";

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [anRes, prodRes, catRes] = await Promise.all([
        fetch("/api/admin/analytics", { cache: "no-store" }),
        fetch("/api/products?sort=newest", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      if (anRes.ok) {
        setAnalytics(await anRes.json());
      }
      if (prodRes.ok) {
        const pd = await prodRes.json();
        setProducts(pd.products || []);
      }
      if (catRes.ok) {
        const cd = await catRes.json();
        setCategories(cd.categories || []);
        if (cd.categories?.[0] && !pCategoryId) {
          setPCategoryId(cd.categories[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [pCategoryId]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginErr(data.error || "Invalid credentials");
      } else if (data.user?.role !== "ADMIN") {
        setLoginErr("This account does not have Atelier Admin access.");
      } else {
        await refreshUser();
      }
    } finally {
      setLoggingIn(false);
    }
  }

  function openNewProductModal() {
    setEditingProductId(null);
    setPName("");
    setPPrice("1499");
    setPCompare("");
    setPCategoryId(categories[0]?.id || "");
    setPStock("10");
    setPDimensions("24 cm × 18 cm");
    setPMaterial("100% Combed Organic Cotton Yarn");
    setPDelivery("Handcrafted to order · 4–6 business days");
    setPDescription("");
    setPStoryNote("");
    setPImages(["/images/crochet/lace-cream.jpg"]);
    setPColorName("Warm Ivory");
    setPColorHex("#F8F3E9");
    setPFeatured(false);
    setPBestseller(false);
    setPCustomizable(false);
    setPCustomPrompt("");
    setShowProductForm(true);
  }

  function openEditProductModal(p: ProductDTO) {
    setEditingProductId(p.id);
    setPName(p.name);
    setPPrice(String(p.priceInr));
    setPCompare(p.compareAtInr ? String(p.compareAtInr) : "");
    setPCategoryId(p.categoryId);
    setPStock(String(p.stock));
    setPDimensions(p.dimensions);
    setPMaterial(p.material);
    setPDelivery(p.estimatedDelivery);
    setPDescription(p.description);
    setPStoryNote(p.storyNote || "");
    setPImages(p.images.length ? p.images : ["/images/crochet/lace-cream.jpg"]);
    setPColorName(p.colors[0]?.name || "Warm Ivory");
    setPColorHex(p.colors[0]?.hex || "#F8F3E9");
    setPFeatured(p.isFeatured);
    setPBestseller(p.isBestseller);
    setPCustomizable(p.isCustomizable);
    setPCustomPrompt(p.customizationPrompt || "");
    setShowProductForm(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Upload failed");
      } else {
        setPImages((prev) => [...prev, data.url]);
        notify("Image uploaded");
      }
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: pName,
      description: pDescription,
      storyNote: pStoryNote || null,
      priceInr: Number(pPrice),
      compareAtInr: pCompare ? Number(pCompare) : null,
      categoryId: pCategoryId,
      images: pImages,
      colors: [{ name: pColorName, hex: pColorHex }],
      dimensions: pDimensions,
      material: pMaterial,
      estimatedDelivery: pDelivery,
      stock: Number(pStock),
      isFeatured: pFeatured,
      isBestseller: pBestseller,
      isCustomizable: pCustomizable,
      customizationPrompt: pCustomizable ? pCustomPrompt || null : null,
    };

    const res = await fetch(
      editingProductId ? `/api/products/${editingProductId}` : "/api/products",
      {
        method: editingProductId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not save product");
      return;
    }

    setShowProductForm(false);
    await loadAdminData();
    notify(editingProductId ? "Product updated" : "Product published");
  }

  async function handleQuickToggle(
    product: ProductDTO,
    field: "isBestseller" | "isFeatured"
  ) {
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !product[field] }),
    });
    await loadAdminData();
  }

  async function handleDeleteProduct(id: string) {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Cannot delete product");
      return;
    }
    await loadAdminData();
    notify("Product deleted");
  }

  async function handleUpdateOrderStatus(orderId: string, status: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAdminData();
      notify(`Order updated to ${status}`);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName, description: newCatDesc }),
    });
    if (res.ok) {
      setNewCatName("");
      setNewCatDesc("");
      await loadAdminData();
      notify("Category added");
    }
  }

  if (authLoading) {
    return <YarnLoader label="Verifying Atelier credentials..." />;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="rounded-[2.5rem] bg-[#FCF9F4] border border-[#EAE0D2] p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAE0D2] text-[#641F25] mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium text-center">
            Protected Atelier Portal
          </p>
          <h1 className="mt-2 font-serif text-3xl text-center text-[#393632]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-xs text-center text-[#635D56]">
            Restricted to authorized Sacha Loop studio curators.
          </p>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@sachaloop.in"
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
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            {loginErr && <p className="text-xs text-red-700">{loginErr}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#641F25] py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
            >
              {loggingIn ? "Verifying..." : "Enter Atelier Dashboard"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-[#EAE0D2]/60 p-4 text-xs text-[#635D56]">
            <p className="font-semibold text-[#393632]">Seeded Admin Credentials:</p>
            <p className="mt-0.5">admin@sachaloop.in / SachaAdmin@2026</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#EAE0D2]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
            Sacha Loop Atelier
          </p>
          <h1 className="mt-1 font-serif text-4xl text-[#393632]">
            Studio Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openNewProductModal}
            className="inline-flex items-center gap-2 rounded-full bg-[#641F25] px-5 py-2.5 text-xs font-medium text-[#F8F3E9] hover:bg-[#4C151A]"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              await refreshUser();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9B9B4] bg-[#FCF9F4] px-4 py-2.5 text-xs font-medium text-[#641F25]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-7 flex flex-wrap gap-2.5">
        {[
          { id: "analytics", label: "Store Analytics", icon: BarChart3 },
          { id: "products", label: `Products (${products.length})`, icon: ShoppingBag },
          {
            id: "orders",
            label: `Orders (${analytics?.allOrders.length || 0})`,
            icon: Package,
          },
          {
            id: "customers",
            label: `Customers (${analytics?.customers.length || 0})`,
            icon: Users,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() =>
                setTab(
                  item.id as "analytics" | "products" | "orders" | "customers"
                )
              }
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#641F25] text-[#F8F3E9]"
                  : "bg-[#FCF9F4] border border-[#EAE0D2] text-[#393632]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading && !analytics ? (
        <YarnLoader label="Gathering studio ledger..." />
      ) : (
        <div className="mt-8">
          {/* ANALYTICS TAB */}
          {tab === "analytics" && analytics && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
                    Total Revenue
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#641F25]">
                    {formatInr(analytics.metrics.totalRevenueInr)}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
                    Total Orders
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#393632]">
                    {analytics.metrics.totalOrders}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
                    Registered Customers
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#393632]">
                    {analytics.metrics.customerCount}
                  </p>
                </div>
                <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
                    Low-Stock Alerts (≤ 5)
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#641F25]">
                    {analytics.metrics.lowStockCount}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Bestsellers */}
                <div className="lg:col-span-6 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-[#393632]">
                    Bestselling Creations
                  </h2>
                  <div className="space-y-3">
                    {analytics.bestsellers.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 py-2 border-b border-[#EAE0D2]/70 last:border-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-12 w-10 rounded-lg object-cover bg-[#EAE0D2]"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#393632] truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#635D56]">
                              {p.salesCount} crafted · Stock: {p.stock}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-[#641F25]">
                          {formatInr(p.priceInr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Low Stock & Recent Orders */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-3">
                    <h2 className="font-serif text-2xl text-[#393632] flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-[#641F25]" />
                      Low-Stock Products
                    </h2>
                    {analytics.lowStockProducts.length === 0 ? (
                      <p className="text-sm text-[#635D56]">
                        All products are comfortably stocked.
                      </p>
                    ) : (
                      analytics.lowStockProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between text-sm py-1.5 border-b border-[#EAE0D2]/60 last:border-0"
                        >
                          <span className="text-[#393632]">{p.name}</span>
                          <span className="rounded-full bg-[#D9B9B4]/50 px-3 py-0.5 text-xs font-semibold text-[#641F25]">
                            {p.stock} left
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-3">
                    <h2 className="font-serif text-2xl text-[#393632]">
                      Recent Orders
                    </h2>
                    {analytics.recentOrders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between text-sm py-1.5 border-b border-[#EAE0D2]/60 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-[#641F25]">
                            {o.orderNumber}
                          </p>
                          <p className="text-xs text-[#635D56]">
                            {o.customerName} · {o.status}
                          </p>
                        </div>
                        <span className="font-semibold text-[#393632]">
                          {formatInr(o.totalInr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {tab === "products" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex gap-4">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-24 w-20 rounded-xl object-cover bg-[#EAE0D2] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-wider text-[#635D56]">
                          {p.category.name}
                        </p>
                        <h3 className="font-serif text-xl text-[#393632] truncate">
                          {p.name}
                        </h3>
                        <p className="text-sm font-semibold text-[#641F25] mt-1">
                          {formatInr(p.priceInr)}
                        </p>
                        <p className="text-xs text-[#635D56] mt-0.5">
                          Stock: <strong>{p.stock}</strong> · Sold: {p.salesCount}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EAE0D2]">
                      <button
                        onClick={() => handleQuickToggle(p, "isBestseller")}
                        className={`rounded-full px-3 py-1 text-[11px] border ${
                          p.isBestseller
                            ? "bg-[#641F25] text-[#F8F3E9] border-[#641F25]"
                            : "border-[#EAE0D2] text-[#635D56]"
                        }`}
                      >
                        Bestseller
                      </button>
                      <button
                        onClick={() => handleQuickToggle(p, "isFeatured")}
                        className={`rounded-full px-3 py-1 text-[11px] border ${
                          p.isFeatured
                            ? "bg-[#A7B29A] text-[#393632] border-[#A7B29A]"
                            : "border-[#EAE0D2] text-[#635D56]"
                        }`}
                      >
                        Featured
                      </button>
                      <div className="ml-auto flex items-center gap-1">
                        <button
                          onClick={() => openEditProductModal(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 rounded-full text-[#641F25] hover:bg-[#EAE0D2]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 rounded-full text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Manage Categories */}
              <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-8">
                <h2 className="font-serif text-2xl text-[#393632] flex items-center gap-2 mb-4">
                  <FolderPlus className="h-5 w-5 text-[#641F25]" />
                  Categories
                </h2>
                <div className="flex flex-wrap gap-2 mb-6">
                  {categories.map((c) => (
                    <span
                      key={c.id}
                      className="rounded-full bg-[#EAE0D2] px-4 py-1.5 text-xs font-medium text-[#393632]"
                    >
                      {c.name} ({c._count?.products ?? 0})
                    </span>
                  ))}
                </div>
                <form
                  onSubmit={handleCreateCategory}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category name"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short collection description"
                    className="rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#641F25] px-5 py-2.5 text-xs font-medium text-[#F8F3E9]"
                  >
                    Create Category
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {tab === "orders" && analytics && (
            <div className="space-y-4">
              {analytics.allOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#EAE0D2]">
                    <div>
                      <p className="font-serif text-2xl text-[#641F25]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#635D56]">
                        {order.customerName} · {order.customerPhone} ·{" "}
                        {order.customerEmail}
                      </p>
                      <p className="text-xs text-[#635D56]">
                        {order.shippingAddress}, {order.city}, {order.state} —{" "}
                        {order.pinCode}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-base font-semibold text-[#393632]">
                        {formatInr(order.totalInr)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(order.id, e.target.value)
                        }
                        aria-label={`Update status for ${order.orderNumber}`}
                        className="rounded-full border border-[#641F25] bg-[#F8F3E9] px-4 py-1.5 text-xs font-medium text-[#641F25]"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#393632]">
                    {order.items.map((i) => (
                      <div key={i.id} className="rounded-xl bg-[#F8F3E9] p-3">
                        <p className="font-medium">
                          {i.productName} × {i.quantity} ({i.selectedColor})
                        </p>
                        {i.customizationText && (
                          <p className="text-[#641F25] italic mt-0.5">
                            Custom: &ldquo;{i.customizationText}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {order.orderNotes && (
                    <p className="text-xs text-[#635D56] italic">
                      Order Note: {order.orderNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {tab === "customers" && analytics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {analytics.customers.map((c) => {
                const spent = c.orders
                  .filter((o) => o.status !== "CANCELLED")
                  .reduce((s, o) => s + o.totalInr, 0);
                return (
                  <div
                    key={c.id}
                    className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-serif text-2xl text-[#393632]">
                          {c.name}
                        </h3>
                        <p className="text-xs text-[#635D56]">{c.email}</p>
                        {c.phone && (
                          <p className="text-xs text-[#635D56]">{c.phone}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#641F25]">
                          {formatInr(spent)}
                        </p>
                        <p className="text-[11px] text-[#635D56]">
                          {c.orders.length} orders
                        </p>
                      </div>
                    </div>

                    {c.orders.length > 0 && (
                      <div className="border-t border-[#EAE0D2] pt-3 space-y-1.5 text-xs">
                        {c.orders.map((o) => (
                          <div
                            key={o.id}
                            className="flex justify-between text-[#635D56]"
                          >
                            <span>
                              {o.orderNumber} ({o.status})
                            </span>
                            <span>{formatInr(o.totalInr)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#393632]/45 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-[2rem] bg-[#FCF9F4] border border-[#EAE0D2] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE0D2]">
              <h2 className="font-serif text-3xl text-[#393632]">
                {editingProductId ? "Edit Creation" : "New Handmade Creation"}
              </h2>
              <button
                onClick={() => setShowProductForm(false)}
                className="p-2 rounded-full hover:bg-[#EAE0D2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Category *
                  </label>
                  <select
                    value={pCategoryId}
                    onChange={(e) => setPCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Compare At (₹)
                  </label>
                  <input
                    type="number"
                    value={pCompare}
                    onChange={(e) => setPCompare(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Multi-Image Upload */}
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Product Photographs ({pImages.length})
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {pImages.map((img, i) => (
                    <div key={`${img}-${i}`} className="relative h-16 w-14">
                      <img
                        src={img}
                        alt="Uploaded preview"
                        className="h-full w-full rounded-lg object-cover border border-[#EAE0D2]"
                      />
                      {pImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPImages((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#641F25] text-white text-[10px] flex items-center justify-center"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <label className="h-16 px-3 rounded-lg border border-dashed border-[#641F25]/50 flex items-center gap-1.5 text-xs text-[#641F25] cursor-pointer hover:bg-[#EAE0D2]/50">
                    <ImagePlus className="h-4 w-4" />
                    {uploadingImg ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pNewImgUrl}
                    onChange={(e) => setPNewImgUrl(e.target.value)}
                    placeholder="Or paste image URL (/images/crochet/...)"
                    className="flex-1 rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (pNewImgUrl.trim()) {
                        setPImages((prev) => [...prev, pNewImgUrl.trim()]);
                        setPNewImgUrl("");
                      }
                    }}
                    className="rounded-xl border border-[#641F25] px-3 py-1.5 text-xs text-[#641F25]"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Primary Color Name
                  </label>
                  <input
                    type="text"
                    required
                    value={pColorName}
                    onChange={(e) => setPColorName(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Color Hex
                  </label>
                  <input
                    type="color"
                    value={pColorHex}
                    onChange={(e) => setPColorHex(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-2 py-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Dimensions
                  </label>
                  <input
                    type="text"
                    required
                    value={pDimensions}
                    onChange={(e) => setPDimensions(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Material
                  </label>
                  <input
                    type="text"
                    required
                    value={pMaterial}
                    onChange={(e) => setPMaterial(e.target.value)}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Estimated Delivery
                </label>
                <input
                  type="text"
                  required
                  value={pDelivery}
                  onChange={(e) => setPDelivery(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-[#641F25]"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pBestseller}
                    onChange={(e) => setPBestseller(e.target.checked)}
                    className="accent-[#641F25]"
                  />
                  Bestseller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pCustomizable}
                    onChange={(e) => setPCustomizable(e.target.checked)}
                    className="accent-[#641F25]"
                  />
                  Customizable
                </label>
              </div>

              {pCustomizable && (
                <input
                  type="text"
                  value={pCustomPrompt}
                  onChange={(e) => setPCustomPrompt(e.target.value)}
                  placeholder="Customization prompt for customer..."
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm"
                />
              )}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="rounded-full border border-[#D9B9B4] px-5 py-2.5 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#641F25] px-7 py-2.5 text-xs font-medium text-[#F8F3E9]"
                >
                  {editingProductId ? "Save Changes" : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
