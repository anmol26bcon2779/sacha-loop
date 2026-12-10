import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/products";
import { slugify } from "@/lib/format";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const sort = searchParams.get("sort") || "popular";
    const bestseller = searchParams.get("bestseller") === "true";
    const featured = searchParams.get("featured") === "true";

    const where: Record<string, unknown> = {};

    if (category && category !== "all") {
      where.category = { slug: category };
    }
    if (bestseller) where.isBestseller = true;
    if (featured) where.isFeatured = true;
    if (minPrice > 0 || maxPrice > 0) {
      where.priceInr = {
        ...(minPrice > 0 ? { gte: minPrice } : {}),
        ...(maxPrice > 0 ? { lte: maxPrice } : {}),
      };
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { material: { contains: search } },
      ];
    }

    let orderBy: Record<string, "asc" | "desc"> = { salesCount: "desc" };
    if (sort === "newest") orderBy = { createdAt: "desc" };
    if (sort === "price-asc") orderBy = { priceInr: "asc" };
    if (sort === "price-desc") orderBy = { priceInr: "desc" };

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        reviews: { select: { rating: true } },
      },
      orderBy,
    });

    return NextResponse.json({
      products: products.map(serializeProduct),
    });
  } catch (err) {
    console.error("Products GET error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

const productCreateSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(10),
  storyNote: z.string().trim().optional().nullable(),
  priceInr: z.number().int().positive(),
  compareAtInr: z.number().int().positive().optional().nullable(),
  categoryId: z.string().min(1),
  images: z.array(z.string().min(1)).min(1, "At least one product image is required"),
  colors: z
    .array(z.object({ name: z.string().min(1), hex: z.string().min(4) }))
    .min(1),
  dimensions: z.string().trim().min(2),
  material: z.string().trim().min(2),
  estimatedDelivery: z.string().trim().min(2),
  stock: z.number().int().min(0),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isCustomizable: z.boolean().default(false),
  customizationPrompt: z.string().trim().optional().nullable(),
});

export async function POST(req: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  try {
    const body = await req.json();
    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.name);
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.product.create({
      data: {
        name: parsed.data.name,
        slug: finalSlug,
        description: parsed.data.description,
        storyNote: parsed.data.storyNote ?? null,
        priceInr: parsed.data.priceInr,
        compareAtInr: parsed.data.compareAtInr ?? null,
        categoryId: parsed.data.categoryId,
        images: JSON.stringify(parsed.data.images),
        colors: JSON.stringify(parsed.data.colors),
        dimensions: parsed.data.dimensions,
        material: parsed.data.material,
        estimatedDelivery: parsed.data.estimatedDelivery,
        stock: parsed.data.stock,
        isFeatured: parsed.data.isFeatured,
        isBestseller: parsed.data.isBestseller,
        isCustomizable: parsed.data.isCustomizable,
        customizationPrompt: parsed.data.customizationPrompt ?? null,
      },
      include: { category: true, reviews: { select: { rating: true } } },
    });

    return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
  } catch (err) {
    console.error("Product POST error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
