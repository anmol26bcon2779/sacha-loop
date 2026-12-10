import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/products";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        category: true,
        reviews: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: {
        category: true,
        reviews: { select: { rating: true } },
      },
      take: 4,
    });

    return NextResponse.json({
      product: serializeProduct(product),
      reviews: product.reviews,
      related: related.map(serializeProduct),
    });
  } catch (err) {
    console.error("Product detail GET error:", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  description: z.string().trim().min(10).optional(),
  storyNote: z.string().trim().optional().nullable(),
  priceInr: z.number().int().positive().optional(),
  compareAtInr: z.number().int().positive().optional().nullable(),
  categoryId: z.string().min(1).optional(),
  images: z.array(z.string().min(1)).min(1).optional(),
  colors: z
    .array(z.object({ name: z.string().min(1), hex: z.string().min(4) }))
    .min(1)
    .optional(),
  dimensions: z.string().trim().min(2).optional(),
  material: z.string().trim().min(2).optional(),
  estimatedDelivery: z.string().trim().min(2).optional(),
  stock: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isCustomizable: z.boolean().optional(),
  customizationPrompt: z.string().trim().optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const { images, colors, ...rest } = parsed.data;
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...rest,
        ...(images ? { images: JSON.stringify(images) } : {}),
        ...(colors ? { colors: JSON.stringify(colors) } : {}),
      },
      include: { category: true, reviews: { select: { rating: true } } },
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (err) {
    console.error("Product PATCH error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Product DELETE error:", err);
    return NextResponse.json(
      { error: "Cannot delete product that belongs to existing orders; set stock to 0 instead." },
      { status: 400 }
    );
  }
}
