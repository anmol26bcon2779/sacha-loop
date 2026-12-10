"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface ShopClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryOption[];
  initialCategory?: string;
  initialSearch?: string;
}

const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: 0, max: 999999 },
  { id: "under-1200", label: "Under ₹1,200", min: 0, max: 1199 },
  { id: "1200-2000", label: "₹1,200 – ₹2,000", min: 1200, max: 2000 },
  { id: "above-2000", label: "Above ₹2,000", min: 2001, max: 999999 },
];

export function ShopClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialSearch = "",
}: ShopClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState<"popular" | "newest" | "price-asc" | "price-desc">("popular");
  const [search, setSearch] = useState(initialSearch);
  const [customOnly, setCustomOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];
    const query = search.trim().toLowerCase();

    const list = initialProducts.filter((p) => {
      if (selectedCategory !== "all" && p.category.slug !== selectedCategory) {
        return false;
      }
      if (p.priceInr < range.min || p.priceInr > range.max) {
        return false;
      }
      if (customOnly && !p.isCustomizable) {
        return false;
      }
      if (query) {
        const hay = `${p.name} ${p.description} ${p.material} ${p.category.name}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === "popular") {
      return [...list].sort((a, b) => b.salesCount - a.salesCount);
    }
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    // newest preserves server order (createdAt desc fallback or id)
    return list;
  }, [initialProducts, selectedCategory, priceRange, sortBy, search, customOnly]);

  function resetFilters() {
    setSelectedCategory("all");
    setPriceRange("all");
    setSortBy("popular");
    setSearch("");
    setCustomOnly(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
          Curated Handmade Studio
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-[#393632]">
          The Sacha Loop Collection
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#635D56]">
          Every bag, flower stem, plushie, and heirloom piece is crocheted slowly by hand. Slight organic variations are part of each treasure&apos;s charm.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
            selectedCategory === "all"
              ? "bg-[#641F25] text-[#F8F3E9]"
              : "bg-[#FCF9F4] border border-[#EAE0D2] text-[#393632] hover:border-[#641F25]/50"
          }`}
        >
          All Treasures
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
              selectedCategory === cat.slug
                ? "bg-[#641F25] text-[#F8F3E9]"
                : "bg-[#FCF9F4] border border-[#EAE0D2] text-[#393632] hover:border-[#641F25]/50"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-4 sm:p-5 mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#635D56] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by piece, yarn, or gift type..."
            aria-label="Search products"
            className="w-full rounded-full border border-[#EAE0D2] bg-[#F8F3E9] pl-10 pr-9 py-2.5 text-sm text-[#393632] placeholder:text-[#635D56]/70 focus:border-[#641F25] focus:outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#635D56] hover:text-[#641F25]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-xs text-[#635D56]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#641F25]" />
            <span>Price:</span>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price range"
              className="rounded-full border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2 text-xs text-[#393632] focus:border-[#641F25] focus:outline-none"
            >
              {PRICE_RANGES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-[#635D56]">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "popular" | "newest" | "price-asc" | "price-desc"
                )
              }
              aria-label="Sort products"
              className="rounded-full border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2 text-xs text-[#393632] focus:border-[#641F25] focus:outline-none"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 rounded-full border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2 text-xs text-[#393632] cursor-pointer">
            <input
              type="checkbox"
              checked={customOnly}
              onChange={(e) => setCustomOnly(e.target.checked)}
              className="accent-[#641F25]"
            />
            Customizable Only
          </label>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-[#635D56]">
        <span>
          Showing <strong className="text-[#393632]">{filteredProducts.length}</strong>{" "}
          handmade {filteredProducts.length === 1 ? "piece" : "pieces"}
        </span>
        {(selectedCategory !== "all" ||
          priceRange !== "all" ||
          search ||
          customOnly) && (
          <button
            onClick={resetFilters}
            className="text-[#641F25] underline underline-offset-4 hover:opacity-80"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] py-16 px-6 text-center"
        >
          <p className="font-serif text-3xl text-[#393632]">
            No handmade treasures match these filters
          </p>
          <p className="mt-2 text-sm text-[#635D56] max-w-md mx-auto">
            Try clearing your search or widening your price range to explore the full Sacha Loop collection.
          </p>
          <button
            onClick={resetFilters}
            className="mt-6 rounded-full bg-[#641F25] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F3E9]"
          >
            Show All Treasures
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
