import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/brand/Icons";
import { SachaLoopLogo } from "@/components/brand/SachaLoopLogo";

const SHOP_CATEGORIES = [
  { name: "Crochet Bags", slug: "crochet-bags" },
  { name: "Crochet Flowers", slug: "crochet-flowers" },
  { name: "Amigurumi & Plushies", slug: "amigurumi-plushies" },
  { name: "Accessories", slug: "accessories" },
  { name: "Home Decor", slug: "home-decor" },
  { name: "Personalized Gifts", slug: "personalized-gifts" },
];

export function Footer() {
  return (
    <footer className="border-t border-[#EAE0D2] bg-[#EAE0D2]/60 text-[#393632]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <SachaLoopLogo showTagline size="md" />
            <p className="text-sm leading-relaxed text-[#635D56] max-w-sm">
              Every piece at Sacha Loop is crocheted by hand, unhurried and deeply personal—crafted to bring warmth, serenity, and thoughtful artistry into your everyday world.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com/sachaloop.studio"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Sacha Loop on Instagram"
                className="inline-flex items-center gap-2 rounded-full border border-[#D9B9B4] bg-[#F8F3E9] px-4 py-2 text-xs font-medium text-[#641F25] hover:bg-[#641F25] hover:text-[#F8F3E9] transition-colors"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                @sachaloop.studio
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif text-lg font-medium text-[#641F25]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#635D56]">
              <li>
                <Link href="/" className="hover:text-[#641F25] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#641F25] transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/our-story" className="hover:text-[#641F25] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#641F25] transition-colors">
                  Contact Studio
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#641F25] transition-colors">
                  Customer Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-lg font-medium text-[#641F25]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#635D56]">
              {SHOP_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="hover:text-[#641F25] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Policies */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-lg font-medium text-[#641F25]">
              Studio & Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#635D56]">
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-0.5 text-[#641F25] shrink-0" />
                <a href="mailto:hello@sachaloop.in" className="hover:text-[#641F25]">
                  hello@sachaloop.in
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 text-[#641F25] shrink-0" />
                <span>+91 98290 11234</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-[#641F25] shrink-0" />
                <span>C-Scheme Atelier, Jaipur, Rajasthan 302001</span>
              </li>
            </ul>

            <div className="pt-3 border-t border-[#D9B9B4]/60 grid grid-cols-2 gap-y-2 text-xs text-[#635D56]">
              <Link href="/policies/shipping" className="hover:text-[#641F25]">
                Shipping Policy
              </Link>
              <Link href="/policies/returns" className="hover:text-[#641F25]">
                Return Policy
              </Link>
              <Link href="/policies/privacy" className="hover:text-[#641F25]">
                Privacy Policy
              </Link>
              <Link href="/policies/terms" className="hover:text-[#641F25]">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#D9B9B4]/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#635D56]">
          <p>© {new Date().getFullYear()} Sacha Loop. Handcrafted with love in India.</p>
          <p className="font-serif italic text-sm text-[#641F25]">
            &ldquo;Made Slowly. Loved Forever.&rdquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
