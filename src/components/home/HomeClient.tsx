"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  Heart,
  Mail,
  Sparkles,
  Star,
  Wand2,
} from "lucide-react";
import { InstagramIcon } from "@/components/brand/Icons";
import type { ProductDTO } from "@/lib/types";
import {
  FloatingThreadAccent,
  HeroYarnArt,
  Reveal,
} from "@/components/motion/YarnAnimations";
import { ProductCard } from "@/components/product/ProductCard";

interface CategoryCardItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

interface ReviewCardItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  productName: string;
}

interface HomeClientProps {
  categories: CategoryCardItem[];
  bestsellers: ProductDTO[];
  reviews: ReviewCardItem[];
}

const PILLARS = [
  {
    icon: Heart,
    title: "Handmade with Care",
    body: "Every stitch is pulled by hand with mindful tension, never rushed through factory looms.",
  },
  {
    icon: Sparkles,
    title: "Unique Designs",
    body: "Thoughtful textures, heirloom motifs, and calm earth-toned palettes designed in small batches.",
  },
  {
    icon: Gift,
    title: "Thoughtful Gifting",
    body: "Arrives tucked in tissue paper, linen ribbon, and a handwritten note ready for gifting.",
  },
  {
    icon: CheckCircle2,
    title: "Made with Love",
    body: "Each creation carries hours of quiet focus, warmth, and enduring emotional value.",
  },
  {
    icon: Wand2,
    title: "Personalized Creations",
    body: "Custom colors, embroidered initials, and tailored keepsake bouquets crafted for your story.",
  },
];

const INSTAGRAM_GALLERY = [
  { src: "/images/crochet/doily-cream.jpg", alt: "Rose garland crochet doily" },
  { src: "/images/crochet/flower-rose.jpg", alt: "Crimson and ivory forever crochet roses" },
  { src: "/images/crochet/bag-crochet.jpg", alt: "Shell stitch yarn tote in progress" },
  { src: "/images/crochet/bear-mis.jpg", alt: "Handmade amigurumi sweater bear" },
  { src: "/images/crochet/lace-cream.jpg", alt: "Heirloom ivory crochet lace" },
  { src: "/images/crochet/hook-yarn.jpg", alt: "Artisan wooden crochet hook" },
];

export function HomeClient({
  categories,
  bestsellers,
  reviews,
}: HomeClientProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subMsg, setSubMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setSubMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubMsg({ type: "err", text: data.error || "Unable to subscribe" });
      } else {
        setSubMsg({ type: "ok", text: data.message });
        setEmail("");
      }
    } catch {
      setSubMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative bg-crochet-weave pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-[#EAE0D2]">
        <FloatingThreadAccent className="hidden md:block absolute top-12 left-8 w-20 h-20 opacity-60" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-7 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 rounded-full border border-[#D9B9B4] bg-[#FCF9F4] px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-[#641F25]"
              >
                <span>A Little World of Handmade Treasures</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-serif text-5xl sm:text-6xl lg:text-[4.25rem] leading-[1.06] tracking-tight text-[#393632]"
              >
                Made Slowly.{" "}
                <span className="italic text-[#641F25] block sm:inline">
                  Loved Forever.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16 }}
                className="text-base sm:text-lg leading-relaxed text-[#635D56] max-w-xl"
              >
                Discover a little world of handmade treasures, where every loop tells a story and every creation carries a little love.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.24 }}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#641F25] px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-[#F8F3E9] hover:bg-[#4C151A] transition-colors shadow-sm"
                  >
                    Explore Collection
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/our-story"
                    className="inline-flex items-center gap-2 rounded-full border border-[#641F25]/40 bg-[#FCF9F4] px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-[#641F25] hover:bg-[#EAE0D2]/70 transition-colors"
                  >
                    Our Story
                  </Link>
                </motion.div>
              </motion.div>

              {/* Animated Yarn Ball & Looping Thread Element */}
              <div className="pt-2 max-w-[270px]">
                <HeroYarnArt />
              </div>
            </div>

            {/* Editorial Lifestyle Photography Collage */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4 items-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-7 space-y-4"
                >
                  <div className="overflow-hidden rounded-[2rem] border border-[#EAE0D2] bg-[#EAE0D2] aspect-[3/4]">
                    <img
                      src="/images/crochet/lace-cream.jpg"
                      alt="Artisan ivory crochet lace heirloom texture"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="overflow-hidden rounded-3xl border border-[#EAE0D2] bg-[#EAE0D2] aspect-[4/3]">
                    <img
                      src="/images/crochet/bag-crochet.jpg"
                      alt="Handmade crochet bag and natural cotton yarn skeins"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-5 space-y-4 pt-8"
                >
                  <div className="overflow-hidden rounded-3xl border border-[#EAE0D2] bg-[#EAE0D2] aspect-square">
                    <img
                      src="/images/crochet/flower-rose.jpg"
                      alt="Hand-crocheted roses in crimson and ivory"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="overflow-hidden rounded-[2rem] border border-[#EAE0D2] bg-[#EAE0D2] aspect-[3/4]">
                    <img
                      src="/images/crochet/bear-mis.jpg"
                      alt="Handmade amigurumi plushie bear wearing a knit sweater"
                      className="h-full w-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section id="collections" className="py-18 sm:py-24 bg-[#F8F3E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                  Curated Galleries
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                  Featured Collections
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#641F25] hover:gap-3 transition-all"
              >
                Browse all treasures
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 0.06}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.35 }}
                  className="group relative flex flex-col overflow-hidden rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] hover:shadow-[0_18px_38px_-24px_rgba(100,31,37,0.28)] transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EAE0D2]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-serif text-2xl text-[#393632] group-hover:text-[#641F25] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#635D56] line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                    <div className="mt-5">
                      <Link
                        href={`/shop?category=${cat.slug}`}
                        className="inline-flex items-center gap-2 rounded-full border border-[#641F25]/35 px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#641F25] group-hover:bg-[#641F25] group-hover:text-[#F8F3E9] transition-colors"
                      >
                        Explore
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BESTSELLERS */}
      <section className="py-18 sm:py-24 bg-[#EAE0D2]/45 border-y border-[#EAE0D2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                Most Cherished
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                Boutique Bestsellers
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#635D56]">
                Timeless handmade favorites chosen most often for slow mornings, quiet corners, and heartfelt gifting.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {bestsellers.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.05}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#641F25] px-8 py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
            >
              View All Creations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. BRAND STORY SECTION */}
      <section className="py-20 sm:py-28 bg-[#F8F3E9] relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[2.25rem] border border-[#EAE0D2] bg-[#EAE0D2]">
                <img
                  src="/images/crochet/hands-crocheting.jpg"
                  alt="Artisan hands gently crocheting cotton thread stitch by stitch"
                  className="w-full h-[420px] sm:h-[500px] object-cover"
                />
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#F8F3E9]/92 backdrop-blur-sm p-4 border border-[#EAE0D2]">
                  <p className="font-serif italic text-lg text-[#641F25]">
                    &ldquo;Real craftsmanship cannot be hurried—every loop holds a moment of calm.&rdquo;
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-6 space-y-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                Our Craft Philosophy
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#393632] leading-tight">
                A Little Love in Every Loop.
              </h2>
              <p className="text-base leading-relaxed text-[#635D56]">
                Sacha Loop began with a single wooden hook, soft unbleached cotton yarn, and a quiet belief that the objects we live with—and gift to those we love—deserve warmth and soul.
              </p>
              <p className="text-base leading-relaxed text-[#635D56]">
                Every tote bag, eternal flower bouquet, and sleepy plushie is created stitch by stitch in small batches. Because no machine can replicate human tension, slight organic variations make your piece genuinely one of a kind.
              </p>
              <div className="pt-2">
                <Link
                  href="/our-story"
                  className="inline-flex items-center gap-2 rounded-full border border-[#641F25] px-7 py-3 text-sm font-medium text-[#641F25] hover:bg-[#641F25] hover:text-[#F8F3E9] transition-colors"
                >
                  Read Our Full Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE SACHA LOOP */}
      <section className="py-18 sm:py-24 bg-[#EAE0D2]/50 border-y border-[#EAE0D2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto mb-14">
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                The Sacha Loop Promise
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                Why Choose Sacha Loop?
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 0.06}>
                  <div className="h-full rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-6 flex flex-col items-start gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAE0D2]/80 text-[#641F25]">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl text-[#393632]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#635D56]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="py-20 sm:py-24 bg-[#F8F3E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto mb-14">
              <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                Kind Words
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                Loved Across Homes
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev, idx) => (
              <Reveal key={rev.id} delay={idx * 0.08}>
                <blockquote className="h-full rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[#641F25] mb-4">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="font-serif text-xl leading-relaxed text-[#393632]">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 pt-4 border-t border-[#EAE0D2]">
                    <p className="text-sm font-semibold text-[#393632]">
                      {rev.authorName}
                    </p>
                    <p className="text-xs text-[#635D56] mt-0.5">
                      Verified collector · {rev.productName}
                    </p>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM GALLERY */}
      <section className="py-18 sm:py-24 bg-[#EAE0D2]/40 border-t border-[#EAE0D2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
                  @sachaloop.studio
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[#393632]">
                  Follow Our Little World
                </h2>
              </div>
              <a
                href="https://instagram.com/sachaloop.studio"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#641F25]/40 bg-[#FCF9F4] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#641F25] hover:bg-[#641F25] hover:text-[#F8F3E9] transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
                Join on Instagram
              </a>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {INSTAGRAM_GALLERY.map((item, idx) => (
              <Reveal key={item.src} delay={idx * 0.04}>
                <a
                  href="https://instagram.com/sachaloop.studio"
                  target="_blank"
                  rel="noreferrer"
                  className="group relative block aspect-square overflow-hidden rounded-2xl border border-[#EAE0D2] bg-[#EAE0D2]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-[#641F25]/0 group-hover:bg-[#641F25]/25 transition-colors flex items-center justify-center">
                    <InstagramIcon className="h-6 w-6 text-[#F8F3E9] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="py-20 sm:py-24 bg-[#F8F3E9]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <Reveal>
            <div className="rounded-[2.5rem] bg-[#FCF9F4] border border-[#EAE0D2] p-8 sm:p-14 relative overflow-hidden">
              <FloatingThreadAccent className="absolute -top-4 -right-4 w-24 h-24 opacity-50" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EAE0D2] text-[#641F25] mb-5">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#393632]">
                Letters from Sacha Loop
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#635D56] max-w-lg mx-auto">
                Slow notes from our Jaipur studio—be the first to know about small-batch releases, seasonal bouquets, and subscriber exclusives.
              </p>

              <form
                onSubmit={handleNewsletter}
                className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 rounded-full border border-[#D9B9B4] bg-[#F8F3E9] px-5 py-3.5 text-sm text-[#393632] placeholder:text-[#635D56]/70 focus:border-[#641F25] focus:outline-none"
                />
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  type="submit"
                  className="rounded-full bg-[#641F25] px-7 py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] disabled:opacity-60 transition-colors"
                >
                  {submitting ? "Joining..." : "Subscribe"}
                </motion.button>
              </form>

              {subMsg && (
                <p
                  className={`mt-4 text-sm ${
                    subMsg.type === "ok" ? "text-[#641F25]" : "text-red-700"
                  }`}
                >
                  {subMsg.text}
                </p>
              )}
              <p className="mt-4 text-[11px] text-[#635D56]/80">
                Use code <span className="font-semibold text-[#641F25]">SACHALOVE10</span> for 10% off your first order above ₹999.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
