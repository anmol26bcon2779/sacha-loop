import React from "react";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, bestsellerRows, reviewRows] = await Promise.all([
    prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
    }),
    prisma.product.findMany({
      where: { isBestseller: true },
      include: { category: true, reviews: { select: { rating: true } } },
      orderBy: { salesCount: "desc" },
      take: 6,
    }),
    prisma.review.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const bestsellers = bestsellerRows.map(serializeProduct);
  const reviews = reviewRows.map((r) => ({
    id: r.id,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    productName: r.product.name,
  }));

  return (
    <HomeClient
      categories={categories}
      bestsellers={bestsellers}
      reviews={reviews}
    />
  );
}
