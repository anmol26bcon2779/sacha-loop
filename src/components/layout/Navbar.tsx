"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { SachaLoopLogo } from "@/components/brand/SachaLoopLogo";
import { useStore } from "@/components/providers/StoreProvider";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/#collections" },
  { label: "Our Story", href: "/our-story" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistIds, setCartDrawerOpen, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F8F3E9]/92 backdrop-blur-md border-b border-[#EAE0D2]">
      {/* Subtle Top Announcement Strip */}
      <div className="bg-[#641F25] text-[#F8F3E9] text-[11px] sm:text-xs tracking-[0.14em] uppercase text-center py-2 px-4">
        Complimentary Pan-India Shipping Above ₹1,499 · Crafted Slowly by Hand
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 sm:h-20 items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link href="/" className="focus:outline-none">
            <SachaLoopLogo size="md" />
          </Link>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.replace("/#", "/"));
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`relative text-sm tracking-[0.06em] transition-colors duration-300 py-1 ${
                    active
                      ? "text-[#641F25] font-medium"
                      : "text-[#393632] hover:text-[#641F25]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#641F25]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search handmade products"
              className="p-2.5 rounded-full text-[#393632] hover:bg-[#EAE0D2]/70 hover:text-[#641F25] transition-colors"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.7} />
            </motion.button>

            <Link
              href="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-full text-[#393632] hover:bg-[#EAE0D2]/70 hover:text-[#641F25] transition-colors"
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.7} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9B9B4] px-1 text-[10px] font-semibold text-[#641F25]">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href={user?.role === "ADMIN" ? "/admin" : "/account"}
              aria-label={user ? "My Account" : "Sign In"}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-full text-[#393632] hover:bg-[#EAE0D2]/70 hover:text-[#641F25] transition-colors"
            >
              {user?.role === "ADMIN" ? (
                <ShieldCheck className="h-[19px] w-[19px] text-[#641F25]" strokeWidth={1.7} />
              ) : (
                <User className="h-[19px] w-[19px]" strokeWidth={1.7} />
              )}
              {user && (
                <span className="text-xs font-medium max-w-20 truncate">
                  {user.role === "ADMIN" ? "Atelier" : user.name.split(" ")[0]}
                </span>
              )}
            </Link>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Shopping Bag"
              className="relative flex items-center gap-1.5 rounded-full bg-[#EAE0D2]/60 hover:bg-[#EAE0D2] px-3 py-2 text-[#393632] hover:text-[#641F25] transition-colors"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.7} />
              <motion.span
                key={cartCount}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 18 }}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#641F25] px-1.5 text-[11px] font-medium text-[#F8F3E9]"
              >
                {cartCount}
              </motion.span>
            </motion.button>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-full text-[#393632] hover:bg-[#EAE0D2]/70"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSearchSubmit}
              className="overflow-hidden border-t border-[#EAE0D2]"
            >
              <div className="flex items-center gap-3 py-3.5">
                <Search className="h-4 w-4 text-[#635D56] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search crochet bags, rose bouquets, sleepy bears, coasters..."
                  autoFocus
                  className="w-full bg-transparent text-sm text-[#393632] placeholder:text-[#635D56]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#641F25] px-4 py-1.5 text-xs font-medium text-[#F8F3E9] hover:bg-[#4C151A] transition-colors"
                >
                  Search
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="lg:hidden overflow-hidden border-t border-[#EAE0D2] bg-[#F8F3E9]"
          >
            <nav className="flex flex-col px-6 py-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-serif text-xl text-[#393632] hover:text-[#641F25] py-1"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-[#EAE0D2] flex items-center gap-4">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#641F25]"
                >
                  <User className="h-4 w-4" />
                  {user ? `${user.name}` : "Sign In / Account"}
                </Link>
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#641F25]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
