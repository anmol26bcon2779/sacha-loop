"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  Heart,
  Minus,
  PackageCheck,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatInr } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "@/components/product/ProductCard";

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string | Date;
}

interface ProductDetailClientProps {
  product: ProductDTO;
  initialReviews: ReviewItem[];
  related: ProductDTO[];
}

export function ProductDetailClient({
  product,
  initialReviews,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist, user, notify } = useStore();
  const [activeImage, setActiveImage] = useState(
    product.images[0] || "/images/crochet/lace-cream.jpg"
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Natural Ivory"
  );
  const [quantity, setQuantity] = useState(1);
  const [customizationText, setCustomizationText] = useState("");
  const [personalizationNotes, setPersonalizationNotes] = useState("");

  // Review state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [revName, setRevName] = useState(user?.name || "");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    addToCart(product, {
      quantity,
      selectedColor,
      customizationText,
      personalizationNotes,
      openDrawer: true,
    });
  }

  function handleBuyNow() {
    addToCart(product, {
      quantity,
      selectedColor,
      customizationText,
      personalizationNotes,
      openDrawer: false,
    });
    router.push("/checkout");
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setRevSubmitting(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: revName,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setRevComment("");
        notify("Thank you for sharing your review");
      } else {
        notify(data.error || "Could not submit review");
      }
    } finally {
      setRevSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-[#635D56]" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#641F25]">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="hover:text-[#641F25]"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-[#393632] truncate">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="overflow-hidden rounded-[2rem] bg-[#EAE0D2] border border-[#EAE0D2] aspect-[4/5]">
            <motion.img
              key={activeImage}
              initial={{ opacity: 0.7, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              src={activeImage}
              alt={`${product.name} — handmade crochet detail`}
              className="h-full w-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  onClick={() => setActiveImage(img)}
                  className={`overflow-hidden rounded-2xl aspect-square border-2 transition-all ${
                    activeImage === img
                      ? "border-[#641F25]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs uppercase tracking-[0.18em] text-[#641F25] font-medium">
                {product.category.name}
              </span>
              {product.isBestseller && (
                <span className="rounded-full bg-[#641F25] px-3 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#F8F3E9]">
                  Bestseller
                </span>
              )}
              {product.isCustomizable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAE0D2] px-3 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#641F25]">
                  <Sparkles className="h-3 w-3" />
                  Personalized
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl text-[#393632] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-semibold text-[#641F25]">
                  {formatInr(product.priceInr)}
                </span>
                {product.compareAtInr && product.compareAtInr > product.priceInr && (
                  <span className="text-base text-[#635D56] line-through">
                    {formatInr(product.compareAtInr)}
                  </span>
                )}
              </div>
              <span className="text-xs text-[#635D56]">Inclusive of all taxes</span>
            </div>

            {reviews.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#635D56]">
                <div className="flex items-center gap-0.5 text-[#641F25]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.round(product.averageRating)
                          ? "fill-current"
                          : "opacity-30"
                      }`}
                    />
                  ))}
                </div>
                <span>
                  {product.averageRating} ({reviews.length}{" "}
                  {reviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#635D56]">
            {product.description}
          </p>

          {product.storyNote && (
            <div className="rounded-2xl bg-[#EAE0D2]/55 border border-[#D9B9B4]/60 px-4 py-3 text-sm italic font-serif text-[#641F25]">
              &ldquo;{product.storyNote}&rdquo;
            </div>
          )}

          {/* Color Selector */}
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#393632] font-medium mb-2.5">
              Yarn Palette:{" "}
              <span className="text-[#641F25] font-semibold">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs border transition-all ${
                      active
                        ? "border-[#641F25] bg-[#FCF9F4] text-[#641F25] font-medium shadow-xs"
                        : "border-[#EAE0D2] bg-[#FCF9F4] text-[#635D56] hover:border-[#D9B9B4]"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#D9B9B4]"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                    {active && <Check className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customization Controls (when customizable) */}
          {product.isCustomizable && (
            <div className="rounded-3xl bg-[#FCF9F4] border border-[#D9B9B4] p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-semibold text-[#641F25]">
                <Sparkles className="h-4 w-4" />
                Personalize Your Creation
              </div>
              {product.customizationPrompt && (
                <p className="text-xs text-[#635D56]">{product.customizationPrompt}</p>
              )}
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Name / Initials / Ribbon Text
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={customizationText}
                  onChange={(e) => setCustomizationText(e.target.value)}
                  placeholder="e.g., For Meera · 14.12.2026"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-2.5 text-sm text-[#393632] focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Personalization Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={personalizationNotes}
                  onChange={(e) => setPersonalizationNotes(e.target.value)}
                  placeholder="Share preferred shade emphasis, gift card message, or wrapping notes..."
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-2.5 text-sm text-[#393632] focus:border-[#641F25] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#D9B9B4] bg-[#FCF9F4] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#393632] hover:text-[#641F25]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#393632]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2 text-[#393632] hover:text-[#641F25]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-full bg-[#641F25] hover:bg-[#4C151A] disabled:bg-[#635D56]/60 px-6 py-3.5 text-sm font-medium text-[#F8F3E9] transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? "Currently Crafted Out" : "Add to Cart"}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`p-3.5 rounded-full border transition-colors ${
                  isWishlisted
                    ? "bg-[#641F25] border-[#641F25] text-[#F8F3E9]"
                    : "bg-[#FCF9F4] border-[#D9B9B4] text-[#641F25] hover:bg-[#EAE0D2]"
                }`}
              >
                <Heart
                  className="h-5 w-5"
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </motion.button>
            </div>

            {!outOfStock && (
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleBuyNow}
                className="w-full rounded-full border border-[#641F25] bg-[#FCF9F4] hover:bg-[#EAE0D2]/70 py-3.5 text-sm font-medium text-[#641F25] transition-colors"
              >
                Buy Now — Express Checkout
              </motion.button>
            )}
          </div>

          {/* Craft Specifications & Handmade Disclaimer */}
          <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-5 space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Ruler className="h-4 w-4 text-[#641F25] mt-0.5 shrink-0" />
              <div>
                <span className="font-medium text-[#393632]">Dimensions: </span>
                <span className="text-[#635D56]">{product.dimensions}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <PackageCheck className="h-4 w-4 text-[#641F25] mt-0.5 shrink-0" />
              <div>
                <span className="font-medium text-[#393632]">Material: </span>
                <span className="text-[#635D56]">{product.material}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-4 w-4 text-[#641F25] mt-0.5 shrink-0" />
              <div>
                <span className="font-medium text-[#393632]">Delivery: </span>
                <span className="text-[#635D56]">{product.estimatedDelivery}</span>
              </div>
            </div>

            <p className="pt-3 border-t border-[#EAE0D2] text-xs leading-relaxed text-[#635D56]">
              <strong className="text-[#641F25]">Handmade Note:</strong> Because every Sacha Loop creation is crocheted entirely by hand without factory molds, gentle variations in stitch tension, petal curl, or sizing may occur—making your piece uniquely yours.
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 pt-14 border-t border-[#EAE0D2]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
              Collector Notes
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-[#393632]">
              Customer Reviews
            </h2>
            <p className="mt-2 text-sm text-[#635D56]">
              Have you welcomed this piece into your home? Leave a gentle note for future collectors.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="e.g., Meera N."
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 text-[#641F25]"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= revRating ? "fill-current" : "opacity-30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share how it feels, looks, or made someone smile..."
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-3.5 py-2.5 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={revSubmitting}
                className="rounded-full bg-[#641F25] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
              >
                {revSubmitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-8 text-center text-sm text-[#635D56]">
                No reviews yet for this creation. Be the first to share your thoughts!
              </div>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-[#393632]">
                      {r.authorName}
                    </p>
                    <div className="flex items-center gap-0.5 text-[#641F25]">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#635D56]">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#EAE0D2]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                You May Also Love
              </p>
              <h2 className="mt-1 font-serif text-3xl sm:text-4xl text-[#393632]">
                Related Treasures
              </h2>
            </div>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="text-sm text-[#641F25] underline underline-offset-4"
            >
              View category
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
