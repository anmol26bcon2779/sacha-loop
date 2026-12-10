import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
    },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

const patchSchema = z.object({
  status: z
    .enum(["PENDING", "CRAFTING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"])
    .optional(),
  paymentStatus: z
    .enum(["PENDING_COD", "AWAITING_PAYMENT", "PAID", "FAILED", "REFUNDED"])
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
  }

  // Customers can only cancel their own PENDING orders
  if (user.role !== "ADMIN") {
    if (existing.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (parsed.data.status !== "CANCELLED" || existing.status !== "PENDING") {
      return NextResponse.json(
        { error: "Only pending orders can be cancelled by customer." },
        { status: 400 }
      );
    }
  }

  const nextStatus = parsed.data.status ?? existing.status;

  const updated = await prisma.$transaction(async (tx) => {
    // Restore stock if cancelling an active non-cancelled COD/paid order
    if (
      nextStatus === "CANCELLED" &&
      existing.status !== "CANCELLED" &&
      (existing.paymentMethod === "COD" || existing.paymentStatus === "PAID")
    ) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            salesCount: { decrement: item.quantity },
          },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        status: nextStatus,
        paymentStatus: parsed.data.paymentStatus ?? existing.paymentStatus,
      },
      include: { items: true },
    });
  });

  return NextResponse.json({ order: updated });
}
