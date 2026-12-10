import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { calculateShippingInr, safeJsonParse } from "@/lib/format";
import { createRazorpayOrder, isRazorpayConfigured } from "@/lib/razorpay";

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  selectedColor: z.string().min(1),
  customizationText: z.string().trim().max(250).optional(),
  personalizationNotes: z.string().trim().max(500).optional(),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  customerPhone: z.string().trim().min(7, "Valid mobile number is required"),
  customerEmail: z.string().trim().email("Valid email address is required"),
  shippingAddress: z.string().trim().min(6, "Complete delivery address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code"),
  orderNotes: z.string().trim().max(500).optional(),
  couponCode: z.string().trim().optional(),
  paymentMethod: z.enum(["COD", "RAZORPAY"]),
  items: z.array(orderItemSchema).min(1, "Your bag is empty"),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    orders,
    razorpayConfigured: isRazorpayConfigured(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.paymentMethod === "RAZORPAY" && !isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured. Please choose Cash on Delivery or configure Razorpay keys in .env.",
          code: "PAYMENT_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const sessionUser = await getSessionUser();

    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productById = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotalInr = 0;
    const preparedItems: {
      productId: string;
      productName: string;
      productSlug: string;
      productImage: string;
      quantity: number;
      unitPriceInr: number;
      selectedColor: string;
      customizationText?: string;
      personalizationNotes?: string;
    }[] = [];

    for (const item of data.items) {
      const prod = productById.get(item.productId);
      if (!prod) {
        return NextResponse.json(
          { error: "One of the items in your bag is no longer available." },
          { status: 404 }
        );
      }
      if (prod.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${prod.stock} left in stock for "${prod.name}". Please adjust quantity.`,
          },
          { status: 400 }
        );
      }
      const imgs = safeJsonParse<string[]>(prod.images, []);
      subtotalInr += prod.priceInr * item.quantity;
      preparedItems.push({
        productId: prod.id,
        productName: prod.name,
        productSlug: prod.slug,
        productImage: imgs[0] || "/images/crochet/lace-cream.jpg",
        quantity: item.quantity,
        unitPriceInr: prod.priceInr,
        selectedColor: item.selectedColor,
        customizationText: item.customizationText,
        personalizationNotes: item.personalizationNotes,
      });
    }

    let discountInr = 0;
    let appliedCoupon: string | null = null;
    if (data.couponCode) {
      const code = data.couponCode.toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code } });
      if (
        coupon &&
        coupon.active &&
        (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
        subtotalInr >= coupon.minOrderInr
      ) {
        discountInr =
          coupon.discountType === "PERCENT"
            ? Math.round((subtotalInr * coupon.discountValue) / 100)
            : Math.min(coupon.discountValue, subtotalInr);
        appliedCoupon = coupon.code;
      }
    }

    const shippingInr = calculateShippingInr(subtotalInr);
    const totalInr = Math.max(0, subtotalInr - discountInr + shippingInr);
    const orderNumber = `SL-2026-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
      .toString()
      .slice(-3)}`;

    let razorpayOrder: Awaited<ReturnType<typeof createRazorpayOrder>> | null = null;
    if (data.paymentMethod === "RAZORPAY") {
      razorpayOrder = await createRazorpayOrder(totalInr, orderNumber);
    }

    const order = await prisma.$transaction(async (tx) => {
      // Only decrement stock immediately for COD; for RAZORPAY decrement upon verified payment
      if (data.paymentMethod === "COD") {
        for (const item of preparedItems) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
              salesCount: { increment: item.quantity },
            },
          });
        }
      }

      return tx.order.create({
        data: {
          orderNumber,
          userId: sessionUser?.id ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress: data.shippingAddress,
          city: data.city,
          state: data.state,
          pinCode: data.pinCode,
          orderNotes: data.orderNotes ?? null,
          subtotalInr,
          shippingInr,
          discountInr,
          totalInr,
          couponCode: appliedCoupon,
          paymentMethod: data.paymentMethod,
          paymentStatus:
            data.paymentMethod === "COD" ? "PENDING_COD" : "AWAITING_PAYMENT",
          razorpayOrderId: razorpayOrder?.id ?? null,
          status: "PENDING",
          items: {
            create: preparedItems,
          },
        },
        include: { items: true },
      });
    });

    return NextResponse.json(
      {
        order,
        razorpayOrder,
        razorpayKeyId:
          data.paymentMethod === "RAZORPAY"
            ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
            : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order POST error:", err);
    return NextResponse.json(
      { error: "Unable to place your order right now." },
      { status: 500 }
    );
  }
}
