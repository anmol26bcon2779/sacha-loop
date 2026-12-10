import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";
import { ShopClient } from "@/components/shop/ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Handmade Crochet",
  description:
    "Browse handmade crochet tote bags, forever flower bouquets, amigurumi plushies, accessories, home decor, and personalized gifts crafted in India.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const [categories, productRows] = await Promise.all([
    prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
    prisma.product.findMany({
      include: { category: true, reviews: { select: { rating: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const products = productRows.map(serializeProduct);

  return (
    <ShopClient
      initialProducts={products}
      categories={categories}
      initialCategory={params.category || "all"}
      initialSearch={params.search || ""}
    />
  );
}
