import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";

export async function GET() {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  const [orders, products, customers] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      include: { category: true, reviews: { select: { rating: true } } },
      orderBy: { salesCount: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            totalInr: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenueInr = activeOrders.reduce((sum, o) => sum + o.totalInr, 0);
  const totalOrders = orders.length;
  const bestsellers = products.slice(0, 5).map(serializeProduct);
  const lowStockProducts = products
    .filter((p) => p.stock <= 5)
    .map(serializeProduct);

  return NextResponse.json({
    metrics: {
      totalOrders,
      activeOrdersCount: activeOrders.length,
      totalRevenueInr,
      customerCount: customers.length,
      lowStockCount: lowStockProducts.length,
    },
    recentOrders: orders.slice(0, 10),
    allOrders: orders,
    bestsellers,
    lowStockProducts,
    customers,
  });
}
