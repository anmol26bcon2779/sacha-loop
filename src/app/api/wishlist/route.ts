import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";

export async function GET() {
  const { user, error } = await requireUser();
  if (!user || error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: { category: true, reviews: { select: { rating: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    items: items.map((item) => serializeProduct(item.product)),
  });
}

const wishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (!user || error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = wishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Product id is required" }, { status: 400 });
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId: parsed.data.productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }

    await prisma.wishlistItem.create({
      data: {
        userId: user.id,
        productId: parsed.data.productId,
      },
    });

    return NextResponse.json({ saved: true });
  } catch (err) {
    console.error("Wishlist toggle error:", err);
    return NextResponse.json({ error: "Could not update wishlist" }, { status: 500 });
  }
}
