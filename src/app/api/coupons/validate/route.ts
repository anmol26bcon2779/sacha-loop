import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const couponSchema = z.object({
  code: z.string().trim().min(1, "Please enter a coupon code"),
  subtotalInr: z.number().int().nonnegative(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid coupon input" },
        { status: 400 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    const coupon = await prisma.coupon.findUnique({ where: { code } });

    if (!coupon || !coupon.active) {
      return NextResponse.json(
        { error: "This coupon code is invalid or no longer active." },
        { status: 404 }
      );
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This coupon code has expired." },
        { status: 400 }
      );
    }

    if (parsed.data.subtotalInr < coupon.minOrderInr) {
      return NextResponse.json(
        {
          error: `Minimum order of ₹${coupon.minOrderInr} required to apply ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    const discountInr =
      coupon.discountType === "PERCENT"
        ? Math.round((parsed.data.subtotalInr * coupon.discountValue) / 100)
        : Math.min(coupon.discountValue, parsed.data.subtotalInr);

    return NextResponse.json({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountInr,
    });
  } catch (err) {
    console.error("Coupon validate error:", err);
    return NextResponse.json({ error: "Could not validate coupon" }, { status: 500 });
  }
}
