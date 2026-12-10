import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Sacha Loop boutique database...");

  // 1. Users
  const adminPasswordHash = await bcrypt.hash("SachaAdmin@2026", 10);
  const customerPasswordHash = await bcrypt.hash("SachaLove@2026", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sachaloop.in" },
    update: {},
    create: {
      name: "Sacha Atelier",
      email: "admin@sachaloop.in",
      phone: "+91 98290 11234",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "ananya@example.com" },
    update: {},
    create: {
      name: "Ananya Sharma",
      email: "ananya@example.com",
      phone: "+91 98112 45890",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      addresses: {
        create: {
          label: "Home",
          fullName: "Ananya Sharma",
          phone: "+91 98112 45890",
          street: "42, Heritage Enclave, C-Scheme",
          city: "Jaipur",
          state: "Rajasthan",
          pinCode: "302001",
          isDefault: true,
        },
      },
    },
  });

  // 2. Categories (Exact 6 Collections from Brand Architecture)
  const categoriesData = [
    {
      name: "Crochet Bags",
      slug: "crochet-bags",
      description: "Slow-woven everyday totes, market bags, and heirloom clutches crafted from sturdy combed cotton.",
      image: "/images/crochet/bag-crochet.jpg",
      displayOrder: 1,
    },
    {
      name: "Crochet Flowers",
      slug: "crochet-flowers",
      description: "Everlasting hand-stitched roses, tulips, and botanical bouquets that never wilt.",
      image: "/images/crochet/flower-rose.jpg",
      displayOrder: 2,
    },
    {
      name: "Amigurumi & Plushies",
      slug: "amigurumi-plushies",
      description: "Gentle yarn companions and miniature keepsakes crocheted stitch by stitch with child-safe yarn.",
      image: "/images/crochet/bear-mis.jpg",
      displayOrder: 3,
    },
    {
      name: "Accessories",
      slug: "accessories",
      description: "Delicate pearl-laced chokers, floral hairpins, and artisanal bag charms.",
      image: "/images/crochet/necklace-lace.jpg",
      displayOrder: 4,
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      description: "Heirloom lace doilies, tufted cushions, and warm table coasters for quiet spaces.",
      image: "/images/crochet/doily-cream.jpg",
      displayOrder: 5,
    },
    {
      name: "Personalized Gifts",
      slug: "personalized-gifts",
      description: "Bespoke keepsakes, custom color bouquets, and monogrammed gift sets made to order.",
      image: "/images/crochet/lace-cream.jpg",
      displayOrder: 6,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        image: cat.image,
        displayOrder: cat.displayOrder,
      },
      create: cat,
    });
    categoryMap[cat.slug] = saved.id;
  }

  // 3. Products
  const productsData = [
    {
      name: "Ivory & Oat Shell Stitch Tote",
      slug: "ivory-oat-shell-stitch-tote",
      description:
        "A serene, spacious everyday tote crafted using traditional shell stitches in unbleached ivory and warm oat cotton yarn. Features reinforced braided straps and a soft linen interior pocket for books, yarn, or Sunday market finds.",
      storyNote: "Takes 14 hours of unhurried hand-crocheting by a single artisan.",
      priceInr: 2299,
      compareAtInr: 2699,
      categorySlug: "crochet-bags",
      images: [
        "/images/crochet/bag-crochet.jpg",
        "/images/crochet/lace-cream.jpg",
        "/images/crochet/hook-yarn.jpg",
      ],
      colors: [
        { name: "Warm Ivory", hex: "#F8F3E9" },
        { name: "Oat Beige", hex: "#C8B9A6" },
        { name: "Burgundy Trim", hex: "#641F25" },
      ],
      dimensions: "34 cm × 30 cm × 10 cm (Strap drop: 26 cm)",
      material: "100% Combed Organic Cotton Macramé & Yarn",
      estimatedDelivery: "Handcrafted to order · Dispatches in 4–6 business days",
      stock: 12,
      isFeatured: true,
      isBestseller: true,
      isCustomizable: false,
      salesCount: 84,
    },
    {
      name: "Heirloom Lace Market Pouch",
      slug: "heirloom-lace-market-pouch",
      description:
        "Inspired by vintage Irish crochet motifs, this soft cream-toned shoulder pouch pairs intricate floral medallions with a buttery cotton drawstring lining.",
      storyNote: "Each floral medallion is stitched individually before being joined seamlessly.",
      priceInr: 1849,
      compareAtInr: null,
      categorySlug: "crochet-bags",
      images: [
        "/images/crochet/lace-cream.jpg",
        "/images/crochet/bag-crochet.jpg",
      ],
      colors: [
        { name: "Champagne Cream", hex: "#EFE4D4" },
        { name: "Dusty Rose", hex: "#D9B9B4" },
      ],
      dimensions: "25 cm × 22 cm × 7 cm",
      material: "Mercerized Egyptian Cotton Thread",
      estimatedDelivery: "Ready to ship · Dispatches in 2–3 business days",
      stock: 9,
      isFeatured: true,
      isBestseller: false,
      isCustomizable: false,
      salesCount: 41,
    },
    {
      name: "Crimson & Ivory Forever Rose Bouquet",
      slug: "crimson-ivory-forever-rose-bouquet",
      description:
        "Three sculptural hand-crocheted roses in deep velvet crimson, blush dusty rose, and warm ivory, complete with wired sage leaves you can gently shape. A timeless gift that stays in bloom forever.",
      storyNote: "Wrapped in kraft paper and a signature burgundy satin ribbon.",
      priceInr: 1499,
      compareAtInr: 1799,
      categorySlug: "crochet-flowers",
      images: [
        "/images/crochet/flower-rose.jpg",
        "/images/crochet/flower-kwiaty.jpg",
      ],
      colors: [
        { name: "Burgundy & Ivory", hex: "#641F25" },
        { name: "Dusty Rose & Cream", hex: "#D9B9B4" },
        { name: "Meadow Mix", hex: "#A7B29A" },
      ],
      dimensions: "Height: 32 cm · Bouquet Span: 20 cm",
      material: "4-Ply Soft Cotton Yarn with Flexible Floral Wire Stems",
      estimatedDelivery: "Handcrafted to order · Dispatches in 3–5 business days",
      stock: 18,
      isFeatured: true,
      isBestseller: true,
      isCustomizable: true,
      customizationPrompt: "Add a handwritten gift card note or custom ribbon monogram",
      salesCount: 112,
    },
    {
      name: "Meadow Bloom Forever Bouquet",
      slug: "meadow-bloom-forever-bouquet",
      description:
        "A joyful bundle of hand-stitched garden blossoms in pastel sage, cream, dusty pink, and warm buttercup tones—crafted to brighten bedside tables, study desks, and anniversary mornings.",
      storyNote: "Nine individual blooms arranged and tied by hand in our studio.",
      priceInr: 1899,
      compareAtInr: 2199,
      categorySlug: "crochet-flowers",
      images: [
        "/images/crochet/flower-kwiaty.jpg",
        "/images/crochet/flower-irene.jpg",
      ],
      colors: [
        { name: "Pastel Meadow", hex: "#D9B9B4" },
        { name: "Sage & Ivory", hex: "#A7B29A" },
      ],
      dimensions: "Height: 35 cm · Bouquet Span: 24 cm",
      material: "100% Breathable Cotton Yarn",
      estimatedDelivery: "Handcrafted to order · Dispatches in 4–6 business days",
      stock: 10,
      isFeatured: false,
      isBestseller: true,
      isCustomizable: true,
      customizationPrompt: "Tell us your preferred flower color palette or gift message",
      salesCount: 68,
    },
    {
      name: "Sage Sweater Sleepy Bear",
      slug: "sage-sweater-sleepy-bear",
      description:
        "An endearing amigurumi bear dressed in a removable ivory ribbed crochet sweater. Hand-embroidered eyes and nose make it gentle and heirloom-safe for nurseries, gifting, or desk companionship.",
      storyNote: "Stuffed with hypoallergenic cloud fiber for the softest squeeze.",
      priceInr: 1399,
      compareAtInr: 1599,
      categorySlug: "amigurumi-plushies",
      images: [
        "/images/crochet/bear-mis.jpg",
        "/images/crochet/bear-amigurumi.jpg",
      ],
      colors: [
        { name: "Muted Sage", hex: "#A7B29A" },
        { name: "Crimson Berry", hex: "#9E3B3B" },
        { name: "Warm Oat", hex: "#D8C8B8" },
      ],
      dimensions: "22 cm tall × 14 cm wide",
      material: "Organic Milk Cotton Yarn & Hypoallergenic Polyfill",
      estimatedDelivery: "Ready to ship · Dispatches in 2–4 business days",
      stock: 15,
      isFeatured: true,
      isBestseller: true,
      isCustomizable: true,
      customizationPrompt: "Optional embroidered initial on the sweater hem (up to 3 letters)",
      salesCount: 95,
    },
    {
      name: "Terracotta Desk Cactus Trio",
      slug: "terracotta-desk-cactus-trio",
      description:
        "Evergreen crochet succulents nestled inside miniature terracotta clay pots tied with soft ribbon. Zero watering required—brings calm botanical warmth to workspaces and bookshelves.",
      storyNote: "Weighted naturally inside real mini clay pots.",
      priceInr: 1199,
      compareAtInr: null,
      categorySlug: "amigurumi-plushies",
      images: [
        "/images/crochet/amigurumi-cactus.jpg",
      ],
      colors: [
        { name: "Forest Sage", hex: "#5F7155" },
        { name: "Dusty Mint", hex: "#A7B29A" },
      ],
      dimensions: "Each pot: 11 cm × 8 cm",
      material: "Combed Cotton Yarn & Natural Terracotta Pots",
      estimatedDelivery: "Ready to ship · Dispatches in 2–3 business days",
      stock: 14,
      isFeatured: false,
      isBestseller: false,
      isCustomizable: false,
      salesCount: 53,
    },
    {
      name: "Pearl & Lace Heirloom Collar Necklace",
      slug: "pearl-lace-heirloom-collar-necklace",
      description:
        "Fine-thread scalloped crochet lace interwoven with freshwater-toned pearl drops. Featherlight on the collarbone and timeless over linen kurtas, summer dresses, or crisp white shirts.",
      storyNote: "Worked with a delicate 1.5mm steel hook for heirloom lace precision.",
      priceInr: 1299,
      compareAtInr: 1499,
      categorySlug: "accessories",
      images: [
        "/images/crochet/necklace-lace.jpg",
        "/images/crochet/lace-cream.jpg",
      ],
      colors: [
        { name: "Ivory Pearl", hex: "#F5EFE6" },
        { name: "Blush Pearl", hex: "#D9B9B4" },
      ],
      dimensions: "Inner circumference: 42 cm (adjustable clasp)",
      material: "Fine Mercerized Cotton Thread & Glass Pearls",
      estimatedDelivery: "Handcrafted to order · Dispatches in 3–4 business days",
      stock: 8,
      isFeatured: true,
      isBestseller: false,
      isCustomizable: false,
      salesCount: 39,
    },
    {
      name: "Botanical Hairpin & Charm Set",
      slug: "botanical-hairpin-charm-set",
      description:
        "A curated duo of miniature crochet floral hair clips paired with a sunburst granny-circle bag charm. Designed to add a gentle, poetic handmade accent to your everyday routine.",
      storyNote: "Finished with nickel-free antique bronze clasps.",
      priceInr: 749,
      compareAtInr: 899,
      categorySlug: "accessories",
      images: [
        "/images/crochet/flower-hairpins.jpg",
        "/images/crochet/keychain-brelok.jpg",
      ],
      colors: [
        { name: "Rose & Ivory", hex: "#D9B9B4" },
        { name: "Ochre & Cream", hex: "#B59A4B" },
      ],
      dimensions: "Clips: 6 cm · Bag Charm: 8 cm diameter",
      material: "100% Cotton Thread & Brass Hardware",
      estimatedDelivery: "Ready to ship · Dispatches in 1–2 business days",
      stock: 22,
      isFeatured: false,
      isBestseller: true,
      isCustomizable: false,
      salesCount: 77,
    },
    {
      name: "Rose Garland Heirloom Doily",
      slug: "rose-garland-heirloom-doily",
      description:
        "An exquisite botanical centerpiece featuring an ivory spiral-lace core framed by twelve hand-sculpted dusty rose blossoms and muted sage leaves. Perfect beneath ceramic vases or tea trays.",
      storyNote: "Blocked flat by hand so every petal rests crisply.",
      priceInr: 1349,
      compareAtInr: 1599,
      categorySlug: "home-decor",
      images: [
        "/images/crochet/doily-cream.jpg",
        "/images/crochet/doilies-vintage.jpg",
      ],
      colors: [
        { name: "Ivory, Rose & Sage", hex: "#EAE0D2" },
        { name: "Pure Cream", hex: "#F8F3E9" },
      ],
      dimensions: "32 cm diameter",
      material: "Fine Combed Lace Cotton",
      estimatedDelivery: "Handcrafted to order · Dispatches in 4–5 business days",
      stock: 7,
      isFeatured: true,
      isBestseller: false,
      isCustomizable: false,
      salesCount: 46,
    },
    {
      name: "Tunisian Stripe Tea Coaster Set (Set of 4)",
      slug: "tunisian-stripe-tea-coaster-set",
      description:
        "Thick, tactile Tunisian-stitch coasters in warm buttercream and deep burgundy stripes. Absorbs condensation gracefully while protecting wooden coffee tables and study desks.",
      storyNote: "Woven densely using Tunisian simple stitch for extra cushion.",
      priceInr: 849,
      compareAtInr: null,
      categorySlug: "home-decor",
      images: [
        "/images/crochet/coaster-tunisian.jpg",
        "/images/crochet/doily-nga.jpg",
      ],
      colors: [
        { name: "Cream & Crimson", hex: "#641F25" },
        { name: "Sage & Ivory", hex: "#A7B29A" },
      ],
      dimensions: "11 cm × 11 cm each (Set of 4)",
      material: "100% Heavyweight Cotton Cord",
      estimatedDelivery: "Ready to ship · Dispatches in 2–3 business days",
      stock: 4, // Low stock to showcase admin low-stock alert!
      isFeatured: false,
      isBestseller: true,
      isCustomizable: false,
      salesCount: 64,
    },
    {
      name: "Bobble Heart Keepsake Cushion",
      slug: "bobble-heart-keepsake-cushion",
      description:
        "A plush, tactile throw cushion featuring raised popcorn-bobble heart panels framed in soft stone-beige trim. Adds comforting texture to reading nooks and bedrooms.",
      storyNote: "Includes removable organic cotton inner pillow insert.",
      priceInr: 2499,
      compareAtInr: 2899,
      categorySlug: "home-decor",
      images: [
        "/images/crochet/pillow-crochet.jpg",
        "/images/crochet/tablecloth-lace.jpg",
      ],
      colors: [
        { name: "Stone & Misty Blue", hex: "#9EB3C8" },
        { name: "Ivory & Dusty Rose", hex: "#D9B9B4" },
      ],
      dimensions: "40 cm × 40 cm",
      material: "Chunky Velvet-Touch Cotton Blend",
      estimatedDelivery: "Handcrafted to order · Dispatches in 5–7 business days",
      stock: 6,
      isFeatured: false,
      isBestseller: false,
      isCustomizable: true,
      customizationPrompt: "Choose your 4-panel color story or add a small corner monogram",
      salesCount: 29,
    },
    {
      name: "Bespoke Memory Box & Monogram Bouquet",
      slug: "bespoke-memory-box-monogram-bouquet",
      description:
        "Our signature personalized gifting experience: a hand-stitched crochet flower stem paired with a miniature keepsake charm, custom-dyed yarn palette, and an embroidered linen ribbon bearing your recipient's name or date.",
      storyNote: "Created specifically for weddings, anniversaries, and heartfelt milestones.",
      priceInr: 2699,
      compareAtInr: 3199,
      categorySlug: "personalized-gifts",
      images: [
        "/images/crochet/yarn-cotton.jpg",
        "/images/crochet/flower-rose.jpg",
        "/images/crochet/keychain-brelok.jpg",
      ],
      colors: [
        { name: "Burgundy & Rose", hex: "#641F25" },
        { name: "Sage & Ivory", hex: "#A7B29A" },
        { name: "Warm Terracotta", hex: "#B85C4F" },
      ],
      dimensions: "Gift Box: 30 cm × 22 cm × 10 cm",
      material: "100% Combed Cotton Yarn, Linen Keepsake Ribbon & Dried Lavender",
      estimatedDelivery: "Custom crafted to order · Dispatches in 5–7 business days",
      stock: 11,
      isFeatured: true,
      isBestseller: true,
      isCustomizable: true,
      customizationPrompt: "Enter name/initials for ribbon embroidery and any preferred flower shades",
      salesCount: 73,
    },
  ];

  const productMap: Record<string, { id: string; name: string; slug: string; priceInr: number; image: string }> = {};

  for (const p of productsData) {
    const saved = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        storyNote: p.storyNote,
        priceInr: p.priceInr,
        compareAtInr: p.compareAtInr,
        categoryId: categoryMap[p.categorySlug],
        images: JSON.stringify(p.images),
        colors: JSON.stringify(p.colors),
        dimensions: p.dimensions,
        material: p.material,
        estimatedDelivery: p.estimatedDelivery,
        stock: p.stock,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isCustomizable: p.isCustomizable,
        customizationPrompt: p.customizationPrompt ?? null,
        salesCount: p.salesCount,
      },
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        storyNote: p.storyNote,
        priceInr: p.priceInr,
        compareAtInr: p.compareAtInr,
        categoryId: categoryMap[p.categorySlug],
        images: JSON.stringify(p.images),
        colors: JSON.stringify(p.colors),
        dimensions: p.dimensions,
        material: p.material,
        estimatedDelivery: p.estimatedDelivery,
        stock: p.stock,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isCustomizable: p.isCustomizable,
        customizationPrompt: p.customizationPrompt ?? null,
        salesCount: p.salesCount,
      },
    });
    productMap[p.slug] = {
      id: saved.id,
      name: saved.name,
      slug: saved.slug,
      priceInr: saved.priceInr,
      image: p.images[0],
    };
  }

  // 4. Reviews (Seed once if empty)
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const reviewsData = [
      {
        productSlug: "ivory-oat-shell-stitch-tote",
        authorName: "Meera Nair",
        rating: 5,
        comment: "The stitch tension is remarkably even and the cotton feels so substantial. I carry my Kindle and sketchbook in it every morning.",
      },
      {
        productSlug: "ivory-oat-shell-stitch-tote",
        authorName: "Riya Deshmukh",
        rating: 5,
        comment: "Arrived wrapped in tissue with a handwritten note. Feels like opening a treasure rather than an online package.",
      },
      {
        productSlug: "crimson-ivory-forever-rose-bouquet",
        authorName: "Kabir Malhotra",
        rating: 5,
        comment: "Gifted this to my mother for her birthday. She keeps it on her bedside table and tells everyone the roses were stitched by hand.",
      },
      {
        productSlug: "crimson-ivory-forever-rose-bouquet",
        authorName: "Sanaaya Kapoor",
        rating: 5,
        comment: "The burgundy ribbon and delicate petal shaping are breathtaking. Worth every rupee.",
      },
      {
        productSlug: "sage-sweater-sleepy-bear",
        authorName: "Divya Krishnan",
        rating: 5,
        comment: "Bought the sage bear for my niece's naming ceremony. The tiny removable sweater is the sweetest detail.",
      },
      {
        productSlug: "rose-garland-heirloom-doily",
        authorName: "Aditi Joshi",
        rating: 5,
        comment: "Looks like a family heirloom straight out of a slow-living magazine. Sits beautifully under our brass teapot.",
      },
      {
        productSlug: "bespoke-memory-box-monogram-bouquet",
        authorName: "Pranav & Ira",
        rating: 5,
        comment: "They embroidered our wedding date onto the linen ribbon with so much care. Truly unforgettable gifting.",
      },
      {
        productSlug: "botanical-hairpin-charm-set",
        authorName: "Neha Kulkarni",
        rating: 4,
        comment: "Dainty and stays securely in thick hair. Love the warm earthy colors.",
      },
    ];

    for (const rev of reviewsData) {
      await prisma.review.create({
        data: {
          productId: productMap[rev.productSlug].id,
          authorName: rev.authorName,
          rating: rev.rating,
          comment: rev.comment,
          verified: true,
        },
      });
    }
  }

  // 5. Coupons
  await prisma.coupon.upsert({
    where: { code: "SACHALOVE10" },
    update: {},
    create: {
      code: "SACHALOVE10",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderInr: 999,
      active: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FIRSTLOOP" },
    update: {},
    create: {
      code: "FIRSTLOOP",
      discountType: "FLAT",
      discountValue: 200,
      minOrderInr: 1499,
      active: true,
    },
  });

  // 6. Sample Persisted Orders (only if no orders exist)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const p1 = productMap["ivory-oat-shell-stitch-tote"];
    const p2 = productMap["crimson-ivory-forever-rose-bouquet"];
    const p3 = productMap["sage-sweater-sleepy-bear"];

    await prisma.order.create({
      data: {
        orderNumber: "SL-2026-1001",
        userId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: "+91 98112 45890",
        shippingAddress: "42, Heritage Enclave, C-Scheme",
        city: "Jaipur",
        state: "Rajasthan",
        pinCode: "302001",
        orderNotes: "Please wrap as an anniversary gift.",
        subtotalInr: p1.priceInr + p2.priceInr,
        shippingInr: 0,
        discountInr: 380,
        totalInr: p1.priceInr + p2.priceInr - 380,
        couponCode: "SACHALOVE10",
        paymentMethod: "COD",
        paymentStatus: "PAID",
        status: "DELIVERED",
        items: {
          create: [
            {
              productId: p1.id,
              productName: p1.name,
              productSlug: p1.slug,
              productImage: p1.image,
              quantity: 1,
              unitPriceInr: p1.priceInr,
              selectedColor: "Warm Ivory",
            },
            {
              productId: p2.id,
              productName: p2.name,
              productSlug: p2.slug,
              productImage: p2.image,
              quantity: 1,
              unitPriceInr: p2.priceInr,
              selectedColor: "Burgundy & Ivory",
              customizationText: "Happy Anniversary, Ma & Pa",
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "SL-2026-1002",
        userId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: "+91 98112 45890",
        shippingAddress: "42, Heritage Enclave, C-Scheme",
        city: "Jaipur",
        state: "Rajasthan",
        pinCode: "302001",
        subtotalInr: p3.priceInr,
        shippingInr: 99,
        discountInr: 0,
        totalInr: p3.priceInr + 99,
        paymentMethod: "COD",
        paymentStatus: "PENDING_COD",
        status: "CRAFTING",
        items: {
          create: [
            {
              productId: p3.id,
              productName: p3.name,
              productSlug: p3.slug,
              productImage: p3.image,
              quantity: 1,
              unitPriceInr: p3.priceInr,
              selectedColor: "Muted Sage",
              customizationText: "A.S.",
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed successfully! Admin:", admin.email, "Customer:", customer.email);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
