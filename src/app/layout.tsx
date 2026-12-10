import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { ThreadBackdrop } from "@/components/motion/YarnAnimations";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Sacha Loop — A Little World of Handmade Treasures",
    template: "%s | Sacha Loop",
  },
  description:
    "Discover Sacha Loop: handcrafted crochet bags, forever crochet flowers, amigurumi plushies, heirloom home decor, and personalized gifts made slowly with love in India.",
  keywords: [
    "Sacha Loop",
    "handmade crochet India",
    "crochet tote bags",
    "crochet flower bouquet",
    "amigurumi plushies",
    "personalized handmade gifts",
    "crochet home decor",
  ],
  openGraph: {
    title: "Sacha Loop — A Little World of Handmade Treasures",
    description:
      "Made Slowly. Loved Forever. Boutique handmade crochet bags, forever blooms, plushies, and keepsake gifts.",
    type: "website",
    locale: "en_IN",
    siteName: "Sacha Loop",
    images: [
      {
        url: "/images/crochet/lace-cream.jpg",
        width: 1200,
        height: 800,
        alt: "Sacha Loop handmade crochet treasures",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F8F3E9] text-[#393632] antialiased">
        <StoreProvider>
          <ThreadBackdrop />
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
