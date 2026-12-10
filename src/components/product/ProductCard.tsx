"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Sparkles } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatInr } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Natural Ivory"
  );
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] overflow-hidden transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(100,31,37,0.28)]"
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAE0D2]/50">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0] || "/images/crochet/lace-cream.jpg"}
            alt={`${product.name} — handmade crochet by Sacha Loop`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 pointer-events-none">
          {product.isBestseller && (
            <span className="inline-flex items-center rounded-full bg-[#641F25] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F8F3E9]">
              Bestseller
            </span>
          )}
          {product.isCustomizable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F3E9]/92 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#641F25] border border-[#D9B9B4]">
              <Sparkles className="h-2.5 w-2.5" />
              Custom
            </span>
          )}
          {outOfStock && (
            <span className="inline-flex items-center rounded-full bg-[#393632]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F8F3E9]">
              Crafted Out
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
            isWishlisted
              ? "bg-[#641F25] border-[#641F25] text-[#F8F3E9]"
              : "bg-[#F8F3E9]/90 border-[#EAE0D2] text-[#393632] hover:text-[#641F25]"
          }`}
        >
          <Heart
            className="h-4 w-4"
            fill={isWishlisted ? "currentColor" : "none"}
            strokeWidth={1.7}
          />
        </motion.button>

        {/* Quick Add Overlay Button */}
        <div className="absolute inset-x-3.5 bottom-3.5 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={outOfStock}
            onClick={() =>
              addToCart(product, {
                quantity: 1,
                selectedColor,
              })
            }
            className="w-full flex items-center justify-center gap-2 rounded-full bg-[#641F25]/95 hover:bg-[#641F25] disabled:bg-[#635D56]/60 px-4 py-2.5 text-xs font-medium tracking-[0.08em] uppercase text-[#F8F3E9] backdrop-blur-sm transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? "Out of Stock" : "Quick Add"}
          </motion.button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#635D56]">
            {product.category.name}
          </p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1 font-serif text-xl leading-snug text-[#393632] group-hover:text-[#641F25] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-[#641F25]">
              {formatInr(product.priceInr)}
            </span>
            {product.compareAtInr && product.compareAtInr > product.priceInr && (
              <span className="text-xs text-[#635D56] line-through">
                {formatInr(product.compareAtInr)}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5" aria-label="Available colors">
            {product.colors.slice(0, 4).map((c) => {
              const active = selectedColor === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  aria-label={`Select color ${c.name}`}
                  onClick={() => setSelectedColor(c.name)}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    active
                      ? "ring-1 ring-[#641F25] ring-offset-2 ring-offset-[#FCF9F4] scale-110"
                      : "border-[#D9B9B4]"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
