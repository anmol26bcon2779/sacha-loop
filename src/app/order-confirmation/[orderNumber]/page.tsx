import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Thank you for your handmade order from Sacha Loop.",
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20">
      <div className="rounded-[2.5rem] bg-[#FCF9F4] border border-[#EAE0D2] p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#A7B29A]/25 text-[#641F25] mb-5">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
          Thank You, {order.customerName}
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-[#393632]">
          Your Order is Confirmed
        </h1>
        <p className="mt-3 text-sm text-[#635D56] max-w-md mx-auto">
          Our artisans have received your request and will prepare every loop with care.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#EAE0D2] px-5 py-2 text-sm font-semibold text-[#641F25]">
          <Package className="h-4 w-4" />
          Order ID: {order.orderNumber}
        </div>
      </div>

      <div className="mt-8 rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm pb-6 border-b border-[#EAE0D2]">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
              Delivering To
            </p>
            <p className="mt-1.5 font-medium text-[#393632]">
              {order.customerName}
            </p>
            <p className="text-[#635D56]">{order.shippingAddress}</p>
            <p className="text-[#635D56]">
              {order.city}, {order.state} — {order.pinCode}
            </p>
            <p className="text-[#635D56] mt-1">{order.customerPhone}</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
              Payment &amp; Status
            </p>
            <p className="mt-1.5 font-medium text-[#393632]">
              Method: {order.paymentMethod === "COD" ? "Cash on Delivery" : "Online Payment"}
            </p>
            <p className="text-[#635D56]">Payment: {order.paymentStatus}</p>
            <p className="text-[#641F25] font-medium mt-1">
              Crafting Status: {order.status}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.14em] text-[#635D56]">
            Items in Your Parcel
          </p>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <img
                src={item.productImage}
                alt={item.productName}
                className="h-16 w-14 rounded-xl object-cover bg-[#EAE0D2]"
              />
              <div className="flex-1">
                <p className="font-serif text-lg text-[#393632]">
                  {item.productName}
                </p>
                <p className="text-xs text-[#635D56]">
                  Shade: {item.selectedColor} · Qty: {item.quantity}
                </p>
                {item.customizationText && (
                  <p className="text-xs italic text-[#641F25]">
                    Custom: &ldquo;{item.customizationText}&rdquo;
                  </p>
                )}
              </div>
              <span className="text-sm font-semibold text-[#393632]">
                {formatInr(item.unitPriceInr * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-[#EAE0D2] pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-[#635D56]">
            <span>Subtotal</span>
            <span>{formatInr(order.subtotalInr)}</span>
          </div>
          {order.discountInr > 0 && (
            <div className="flex justify-between text-[#641F25]">
              <span>Discount ({order.couponCode})</span>
              <span>−{formatInr(order.discountInr)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#635D56]">
            <span>Shipping</span>
            <span>
              {order.shippingInr === 0
                ? "Complimentary"
                : formatInr(order.shippingInr)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#EAE0D2] font-semibold text-base text-[#393632]">
            <span>Total Paid / Payable</span>
            <span className="text-[#641F25]">{formatInr(order.totalInr)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/account"
          className="rounded-full border border-[#641F25] px-7 py-3 text-sm font-medium text-[#641F25] hover:bg-[#EAE0D2]/60 transition-colors"
        >
          Track in My Account
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-[#641F25] px-7 py-3 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
        >
          Continue Exploring
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
