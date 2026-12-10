import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    return { title: "Product Not Found" };
  }

  let firstImage = "/images/crochet/lace-cream.jpg";
  try {
    const parsed = JSON.parse(product.images);
    if (Array.isArray(parsed) && parsed[0]) firstImage = parsed[0];
  } catch {
    // fallback
  }

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | Sacha Loop`,
      description: product.description.slice(0, 155),
      images: [{ url: firstImage, alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const productRow = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!productRow) {
    notFound();
  }

  const relatedRows = await prisma.product.findMany({
    where: {
      categoryId: productRow.categoryId,
      id: { not: productRow.id },
    },
    include: { category: true, reviews: { select: { rating: true } } },
    take: 4,
  });

  const product = serializeProduct(productRow);
  const related = relatedRows.map(serializeProduct);

  // JSON-LD Product Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: "Sacha Loop",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.priceInr,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={productRow.reviews}
        related={related}
      />
    </>
  );
}
