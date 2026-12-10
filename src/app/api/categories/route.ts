import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  });
  return NextResponse.json({ categories });
}

const categorySchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(5),
  image: z.string().min(1).default("/images/crochet/lace-cream.jpg"),
});

export async function POST(req: Request) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name);
    const count = await prisma.category.count();
    const category = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description,
        image: parsed.data.image,
        displayOrder: count + 1,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("Category POST error:", err);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
