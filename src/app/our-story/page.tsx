import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, FloatingThreadAccent } from "@/components/motion/YarnAnimations";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover the story behind Sacha Loop — a handmade crochet studio celebrating slow living, patient craftsmanship, and thoughtful gifts made with love.",
};

export default function OurStoryPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Editorial Hero */}
      <section className="relative bg-crochet-weave py-16 sm:py-24 border-b border-[#EAE0D2]">
        <FloatingThreadAccent className="hidden md:block absolute top-10 right-12 w-24 h-24 opacity-60" />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#641F25] font-medium">
            Our Story &amp; Philosophy
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl text-[#393632] leading-tight">
            Beautiful Things{" "}
            <span className="italic text-[#641F25]">Take Time.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#635D56] max-w-2xl mx-auto">
            Sacha Loop was born from quiet afternoons with a warm cup of chai, unbleached cotton skeins, and the gentle rhythm of a single crochet hook pulling one honest loop after another.
          </p>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-12">
          <div className="overflow-hidden rounded-[2.5rem] border border-[#EAE0D2] bg-[#EAE0D2]">
            <img
              src="/images/crochet/hands-crocheting.jpg"
              alt="Artisan hands crocheting delicate cotton lace slowly"
              className="w-full h-[360px] sm:h-[520px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 1: The Inspiration */}
      <section className="py-18 sm:py-24 bg-[#F8F3E9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
              01 · The Inspiration
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#393632]">
              Truth in Every Stitch
            </h2>
            <p className="text-base leading-relaxed text-[#635D56]">
              The word &ldquo;Sacha&rdquo; means true, honest, and sincere. We wanted to build an independent handmade home where nothing feels disposable or hurried—where every bag, forever blossom, and keepsake plushie carries the genuine warmth of human hands.
            </p>
            <p className="text-base leading-relaxed text-[#635D56]">
              In a world full of overnight factory parcels, we believe gifting someone a piece that took ten to sixteen hours to stitch by hand turns a simple gesture into a lifelong memory.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#EAE0D2] bg-[#EAE0D2]">
              <img
                src="/images/crochet/lace-cream.jpg"
                alt="Handcrafted ivory crochet floral lace motifs"
                className="w-full h-[400px] object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 2: The Art of Crochet */}
      <section className="py-18 sm:py-24 bg-[#EAE0D2]/45 border-y border-[#EAE0D2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-3xl border border-[#EAE0D2] aspect-[3/4]">
                <img
                  src="/images/crochet/hook-yarn.jpg"
                  alt="Hand-carved wooden crochet hook"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-3xl border border-[#EAE0D2] aspect-[3/4] mt-8">
                <img
                  src="/images/crochet/yarn-over.jpg"
                  alt="Close-up crochet yarn over stitch detail"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
              02 · The Art of Crochet
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#393632]">
              A Craft Machines Cannot Imitate
            </h2>
            <p className="text-base leading-relaxed text-[#635D56]">
              Unlike knitting, true crochet can never be replicated by industrial machinery. Every single loop, treble stitch, bobble, and rose petal must be formed individually with a hook and practiced fingers.
            </p>
            <p className="text-base leading-relaxed text-[#635D56]">
              We work primarily with breathable combed cotton, mercerized lace thread, and soft milk-cotton fibers chosen for longevity, comfort, and timeless neutral tones.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Section 3: The Handmade Process & Philosophy */}
      <section className="py-20 sm:py-28 bg-[#F8F3E9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                03 · Our Handmade Process
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                From Yarn Skein to Treasure
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                step: "Step I",
                title: "Selecting Mindful Fibers",
                text: "We curate soft, breathable cotton yarns in ivory, oat beige, dusty rose, sage, and deep burgundy—tested for structure and gentle touch.",
              },
              {
                step: "Step II",
                title: "Unhurried Stitch Work",
                text: "Each creation is crocheted loop by loop in small batches, blocked flat for crisp geometry, and reinforced at stress points for daily durability.",
              },
              {
                step: "Step III",
                title: "Wrapped Like a Letter",
                text: "Before leaving our Jaipur studio, every order is inspected, tied with cotton ribbon, and nestled in recyclable kraft keepsake packaging.",
              },
            ].map((card, idx) => (
              <Reveal key={card.step} delay={idx * 0.08}>
                <div className="h-full rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-8 space-y-3">
                  <span className="font-serif italic text-xl text-[#641F25]">
                    {card.step}
                  </span>
                  <h3 className="font-serif text-2xl text-[#393632]">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-[#635D56]">{card.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15}>
            <div className="mt-16 rounded-[2.5rem] bg-[#641F25] text-[#F8F3E9] p-10 sm:p-14 text-center">
              <p className="text-xs uppercase tracking-[0.22em] text-[#D9B9B4]">
                04 · Our Philosophy
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl">
                &ldquo;Carry less noise. Keep things made with heart.&rdquo;
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#EAE0D2]/90 max-w-xl mx-auto">
                Thank you for supporting slow craft and welcoming Sacha Loop into your home and celebrations.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F8F3E9] px-7 py-3.5 text-sm font-medium text-[#641F25] hover:bg-[#EAE0D2] transition-colors"
                >
                  Explore the Shop
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9B9B4]/60 px-7 py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#F8F3E9]/10 transition-colors"
                >
                  Request a Custom Gift
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
