import React from "react";
import type { Metadata } from "next";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Sacha Loop handmade crochet order.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string }>;
}) {
  const params = await searchParams;
  return (
    <CheckoutClient
      razorpayConfigured={isRazorpayConfigured()}
      initialCoupon={params.coupon || ""}
    />
  );
}
