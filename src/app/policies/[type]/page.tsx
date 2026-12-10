import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const POLICIES: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    title: "Shipping Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Crafting & Dispatch Timelines",
        body: "Ready-to-ship pieces leave our Jaipur studio within 2–3 business days. Made-to-order and personalized creations require 4–7 business days of careful hand-crocheting before dispatch.",
      },
      {
        heading: "Pan-India Delivery & Rates",
        body: "We offer complimentary shipping across India on orders of ₹1,499 and above. Orders below ₹1,499 carry a flat ₹99 standard courier fee. Delivery typically arrives within 3–6 business days after dispatch.",
      },
      {
        heading: "Order Tracking",
        body: "You can view live crafting and shipment milestones anytime inside your Customer Account under Order History.",
      },
    ],
  },
  returns: {
    title: "Return & Exchange Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Handmade Nature & Care",
        body: "Each Sacha Loop item is crafted stitch by stitch without industrial molds. Slight organic variations in stitch tension or petal shape are a hallmark of authentic handmade crochet, not a defect.",
      },
      {
        heading: "Eligible Returns",
        body: "If your parcel arrives damaged in transit or differs significantly from your order, please write to hello@sachaloop.in within 48 hours of delivery with photos and your Order ID. We will gladly repair, replace, or refund your piece.",
      },
      {
        heading: "Custom & Personalized Pieces",
        body: "Custom monogrammed gifts and bespoke color commissions are crafted exclusively for you and are non-returnable unless damaged upon arrival.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: "We collect only the details needed to craft and deliver your order: your name, email address, phone number, delivery address, and optional personalization notes.",
      },
      {
        heading: "How We Protect Your Data",
        body: "Account passwords are encrypted with industry-standard hashing, sessions use secure HttpOnly cookies, and online payments are processed exclusively through verified payment gateway credentials without storing card data on our servers.",
      },
      {
        heading: "No Third-Party Selling",
        body: "Sacha Loop never sells, rents, or trades your personal contact information with marketers.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 2026",
    sections: [
      {
        heading: "Artisan Production",
        body: "By placing an order with Sacha Loop, you acknowledge our crafting lead times and the one-of-a-kind handmade character of every piece.",
      },
      {
        heading: "Pricing & Payments",
        body: "All prices are listed in Indian Rupees (INR / ₹). Orders may be placed via Cash on Delivery or online payment where configured. Pending orders may be cancelled prior to the start of crafting.",
      },
      {
        heading: "Intellectual Property",
        body: "All Sacha Loop brand marks, photography, product copy, and original crochet designs remain the creative property of Sacha Loop.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const policy = POLICIES[type];
  return { title: policy ? policy.title : "Studio Policy" };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const policy = POLICIES[type];
  if (!policy) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
        Sacha Loop Studio Policy · Updated {policy.updated}
      </p>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-[#393632]">
        {policy.title}
      </h1>

      <div className="mt-10 space-y-6">
        {policy.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7"
          >
            <h2 className="font-serif text-2xl text-[#641F25]">{sec.heading}</h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#635D56]">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3 text-xs text-[#635D56]">
        {Object.entries(POLICIES).map(([key, item]) => (
          <Link
            key={key}
            href={`/policies/${key}`}
            className={`rounded-full px-4 py-2 border ${
              key === type
                ? "border-[#641F25] bg-[#641F25] text-[#F8F3E9]"
                : "border-[#EAE0D2] bg-[#FCF9F4] hover:border-[#641F25]"
            }`}
          >
            {item.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
