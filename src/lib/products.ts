import { safeJsonParse } from "./format";
import type { ProductColor, ProductDTO } from "./types";

type ProductWithRelations = {
  id: string;
  name: string;
  slug: string;
  description: string;
  storyNote: string | null;
  priceInr: number;
  compareAtInr: number | null;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  images: string;
  colors: string;
  dimensions: string;
  material: string;
  estimatedDelivery: string;
  stock: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isCustomizable: boolean;
  customizationPrompt: string | null;
  salesCount: number;
  reviews?: { rating: number }[];
};

export function serializeProduct(p: ProductWithRelations): ProductDTO {
  const images = safeJsonParse<string[]>(p.images, []);
  const colors = safeJsonParse<ProductColor[]>(p.colors, []);
  const reviews = p.reviews ?? [];
  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? Math.round(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10
        ) / 10
      : 5;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    storyNote: p.storyNote,
    priceInr: p.priceInr,
    compareAtInr: p.compareAtInr,
    categoryId: p.categoryId,
    category: p.category,
    images,
    colors,
    dimensions: p.dimensions,
    material: p.material,
    estimatedDelivery: p.estimatedDelivery,
    stock: p.stock,
    isFeatured: p.isFeatured,
    isBestseller: p.isBestseller,
    isCustomizable: p.isCustomizable,
    customizationPrompt: p.customizationPrompt,
    salesCount: p.salesCount,
    averageRating,
    reviewCount,
  };
}
