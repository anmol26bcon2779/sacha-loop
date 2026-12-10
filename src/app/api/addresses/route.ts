import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  label: z.string().trim().min(1).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(7, "Phone number is required"),
  street: z.string().trim().min(5, "Street address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pinCode: z.string().trim().regex(/^\d{6}$/, "PIN code must be 6 digits"),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  const { user, error } = await requireUser();
  if (!user || error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (!user || error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid address" },
        { status: 400 }
      );
    }

    if (parsed.data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: parsed.data.label,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        street: parsed.data.street,
        city: parsed.data.city,
        state: parsed.data.state,
        pinCode: parsed.data.pinCode,
        isDefault: parsed.data.isDefault ?? false,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    console.error("Address create error:", err);
    return NextResponse.json({ error: "Could not save address" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { user, error } = await requireUser();
  if (!user || error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address id required" }, { status: 400 });
  }

  await prisma.address.deleteMany({
    where: { id, userId: user.id },
  });
  return NextResponse.json({ ok: true });
}
