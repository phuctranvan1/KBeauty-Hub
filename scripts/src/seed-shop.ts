import {
  db,
  categoriesTable,
  productsTable,
  bannersTable,
  reviewsTable,
  promoCodesTable,
  faqsTable,
} from "@workspace/db";

async function main() {
  console.log("Seeding K-Beauty shop...");

  await db.delete(reviewsTable);
  await db.delete(productsTable);
  await db.delete(categoriesTable);
  await db.delete(bannersTable);
  await db.delete(promoCodesTable);
  await db.delete(faqsTable);

  const cats = [
    {
      slug: "cleansers",
      name: "Cleansers",
      description: "Gentle oil and water cleansers for the K-beauty double-cleanse ritual.",
      imageUrl:
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
      sortOrder: 1,
    },
    {
      slug: "toners-essences",
      name: "Toners & Essences",
      description: "Hydrating first treatments for plump, dewy glass skin.",
      imageUrl:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
      sortOrder: 2,
    },
    {
      slug: "serums-ampoules",
      name: "Serums & Ampoules",
      description: "Concentrated treatments with snail mucin, niacinamide, and ginseng.",
      imageUrl:
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
      sortOrder: 3,
    },
    {
      slug: "moisturizers",
      name: "Moisturizers",
      description: "Pillowy creams and barrier-supporting gels.",
      imageUrl:
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80",
      sortOrder: 4,
    },
    {
      slug: "masks",
      name: "Sheet Masks",
      description: "10-minute rituals from Seoul's most-loved labs.",
      imageUrl:
        "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80",
      sortOrder: 5,
    },
    {
      slug: "sunscreen",
      name: "Sunscreen",
      description: "Featherlight SPF that disappears into the skin.",
      imageUrl:
        "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80",
      sortOrder: 6,
    },
    {
      slug: "makeup",
      name: "Makeup",
      description: "Cushion compacts, lip tints and blush for an effortless flush.",
      imageUrl:
        "https://images.unsplash.com/photo-1522335789203-aaa2da3a7ed4?auto=format&fit=crop&w=900&q=80",
      sortOrder: 7,
    },
  ];
  await db.insert(categoriesTable).values(cats);

  await db.insert(bannersTable).values([
    {
      title: "Glass Skin, Bottled.",
      subtitle:
        "The new Hanbang Glow Ampoule — ginseng, niacinamide, and 12 hours of luminous calm.",
      imageUrl:
        "https://images.unsplash.com/photo-1571875257727-256c39da42af?auto=format&fit=crop&w=2000&q=80",
      ctaLabel: "Shop the Ampoule",
      ctaHref: "/shop/hanbang-glow-ampoule",
      accentColor: "#C99A8E",
      sortOrder: 1,
    },
    {
      title: "Free shipping over $50",
      subtitle:
        "Plus a complimentary sheet mask trio with every order this month.",
      imageUrl:
        "https://images.unsplash.com/photo-1620916297893-9a2b2cc1bb45?auto=format&fit=crop&w=2000&q=80",
      ctaLabel: "Shop Now",
      ctaHref: "/shop",
      accentColor: "#E8D5C4",
      sortOrder: 2,
    },
    {
      title: "The Cleanser Edit",
      subtitle:
        "Six gentle heroes for the double cleanse, hand-picked by our Seoul team.",
      imageUrl:
        "https://images.unsplash.com/photo-1631730486572-226d1f595b68?auto=format&fit=crop&w=2000&q=80",
      ctaLabel: "Explore",
      ctaHref: "/category/cleansers",
      accentColor: "#A8B5A0",
      sortOrder: 3,
    },
  ]);

  type P = typeof productsTable.$inferInsert;
  const products: P[] = [
    {
      slug: "hanbang-glow-ampoule",
      name: "Hanbang Glow Ampoule",
      koreanName: "한방 글로우 앰플",
      brand: "Soomu",
      categorySlug: "serums-ampoules",
      price: "48.00",
      compareAtPrice: "58.00",
      imageUrl:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A weightless ampoule blending six-year red ginseng, 5% niacinamide, and a fermented hanbang complex to deliver luminous, even-toned skin.",
      ingredients:
        "Panax Ginseng Root Extract, Niacinamide, Sodium Hyaluronate, Centella Asiatica Extract, Adenosine, Glycerin.",
      howToUse:
        "After toner, dispense 3-4 drops, press gently into face and neck. Follow with moisturizer and SPF.",
      volume: "30ml",
      skinTypes: ["all", "dry", "normal", "combination"],
      concerns: ["brightening", "hydration", "anti-aging"],
      rating: "4.92",
      reviewCount: 1283,
      badge: "Bestseller",
      isBestseller: true,
      isFeatured: true,
      isNew: false,
      popularity: 98,
    },
    {
      slug: "snow-petal-cleansing-oil",
      name: "Snow Petal Cleansing Oil",
      koreanName: "설화 클렌징 오일",
      brand: "Yuja Lab",
      categorySlug: "cleansers",
      price: "32.00",
      imageUrl:
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A camellia-rich cleansing oil that melts away SPF and makeup without stripping the skin barrier.",
      ingredients:
        "Camellia Japonica Seed Oil, Caprylic/Capric Triglyceride, Tocopherol, Lavandula Angustifolia Oil.",
      howToUse:
        "On dry skin, massage 2-3 pumps in circular motions. Emulsify with water and rinse. Follow with a water cleanser.",
      volume: "200ml",
      skinTypes: ["all", "dry", "sensitive"],
      concerns: ["hydration", "soothing"],
      rating: "4.87",
      reviewCount: 942,
      isBestseller: true,
      isFeatured: true,
      popularity: 94,
    },
    {
      slug: "rice-water-jelly-cleanser",
      name: "Rice Water Jelly Cleanser",
      koreanName: "쌀물 젤리 클렌저",
      brand: "Mago",
      categorySlug: "cleansers",
      price: "22.00",
      imageUrl:
        "https://images.unsplash.com/photo-1631730486572-226d1f595b68?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1631730486572-226d1f595b68?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A low-pH jelly cleanser with fermented rice water for a softly polished finish.",
      ingredients: "Oryza Sativa Extract, Glycerin, Cocamidopropyl Betaine, Panthenol.",
      howToUse: "Lather with water. Massage onto damp skin for 30 seconds. Rinse.",
      volume: "150ml",
      skinTypes: ["all", "oily", "combination"],
      concerns: ["brightening", "oil-control"],
      rating: "4.78",
      reviewCount: 612,
      isNew: true,
      popularity: 80,
    },
    {
      slug: "dewdrop-essence-toner",
      name: "Dewdrop Essence Toner",
      koreanName: "이슬방울 에센스 토너",
      brand: "Soomu",
      categorySlug: "toners-essences",
      price: "38.00",
      imageUrl:
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A first-treatment essence with 92% birch sap and bifida ferment for a plumped, dewy base.",
      ingredients:
        "Betula Platyphylla Japonica Juice, Bifida Ferment Lysate, Sodium Hyaluronate, Beta-Glucan.",
      howToUse:
        "Pour 2-3 drops into palms and press into skin after cleansing. Layer twice for extra hydration.",
      volume: "150ml",
      skinTypes: ["all", "dry", "sensitive"],
      concerns: ["hydration", "soothing"],
      rating: "4.9",
      reviewCount: 1102,
      isBestseller: true,
      isFeatured: true,
      popularity: 96,
    },
    {
      slug: "centella-calm-ampoule",
      name: "Centella Calm Ampoule",
      koreanName: "센텔라 카밍 앰플",
      brand: "Yuja Lab",
      categorySlug: "serums-ampoules",
      price: "29.00",
      imageUrl:
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A cooling ampoule with 80% centella asiatica extract to soothe redness and post-blemish marks.",
      ingredients: "Centella Asiatica Extract, Madecassoside, Asiaticoside, Allantoin, Panthenol.",
      howToUse: "Apply to clean skin morning and night. Layer with moisturizer.",
      volume: "30ml",
      skinTypes: ["sensitive", "oily", "combination"],
      concerns: ["soothing", "acne"],
      rating: "4.82",
      reviewCount: 743,
      popularity: 88,
    },
    {
      slug: "glass-veil-moisturizer",
      name: "Glass Veil Moisturizer",
      koreanName: "글라스 베일 모이스처라이저",
      brand: "Soomu",
      categorySlug: "moisturizers",
      price: "42.00",
      imageUrl:
        "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A featherlight gel-cream with squalane and ceramides for a luminous glass-skin finish.",
      ingredients: "Squalane, Ceramide NP, Sodium Hyaluronate, Madecassoside, Glycerin.",
      howToUse: "Apply a pearl-sized amount to face and neck after serum.",
      volume: "50ml",
      skinTypes: ["all", "normal", "combination"],
      concerns: ["hydration", "brightening"],
      rating: "4.88",
      reviewCount: 528,
      isBestseller: true,
      isFeatured: true,
      popularity: 92,
    },
    {
      slug: "barrier-balm-cream",
      name: "Barrier Balm Cream",
      koreanName: "배리어 밤 크림",
      brand: "Mago",
      categorySlug: "moisturizers",
      price: "36.00",
      imageUrl:
        "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A rich barrier-restoring cream with peptides and panthenol for compromised, irritated skin.",
      ingredients: "Panthenol, Madecassoside, Peptide Complex, Shea Butter, Squalane.",
      howToUse: "Massage gently onto skin morning and night.",
      volume: "55ml",
      skinTypes: ["sensitive", "dry"],
      concerns: ["soothing", "anti-aging", "hydration"],
      rating: "4.86",
      reviewCount: 419,
      popularity: 78,
    },
    {
      slug: "petal-veil-sunscreen",
      name: "Petal Veil Sunscreen SPF 50+",
      koreanName: "페탈 베일 선스크린",
      brand: "Soomu",
      categorySlug: "sunscreen",
      price: "28.00",
      imageUrl:
        "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1556228841-a3c527ebefe5?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A no-white-cast chemical-physical hybrid sunscreen with a satin finish that doubles as makeup primer.",
      ingredients:
        "Uvinul A Plus, Tinosorb S, Niacinamide, Centella Asiatica Extract, Squalane.",
      howToUse: "Apply two finger-lengths as the last step of your morning routine.",
      volume: "50ml",
      skinTypes: ["all"],
      concerns: ["anti-aging", "brightening"],
      rating: "4.94",
      reviewCount: 1850,
      badge: "Editor's Pick",
      isBestseller: true,
      isFeatured: true,
      popularity: 99,
    },
    {
      slug: "yuzu-glow-sheet-mask",
      name: "Yuzu Glow Sheet Mask (10pk)",
      koreanName: "유자 글로우 시트 마스크",
      brand: "Yuja Lab",
      categorySlug: "masks",
      price: "24.00",
      imageUrl:
        "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "Ten brightening sheet masks soaked in yuzu and vitamin C essence. The 10-minute Seoul shortcut.",
      ingredients: "Citrus Junos Fruit Extract, Ascorbyl Glucoside, Glycerin, Niacinamide.",
      howToUse: "Apply mask to clean skin. Leave for 10-15 minutes. Pat in remaining essence.",
      volume: "10 x 25ml",
      skinTypes: ["all"],
      concerns: ["brightening", "hydration"],
      rating: "4.81",
      reviewCount: 2104,
      isBestseller: true,
      popularity: 95,
    },
    {
      slug: "midnight-honey-mask",
      name: "Midnight Honey Sleeping Mask",
      koreanName: "미드나이트 허니 슬리핑 마스크",
      brand: "Mago",
      categorySlug: "masks",
      price: "34.00",
      imageUrl:
        "https://images.unsplash.com/photo-1620916297893-9a2b2cc1bb45?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1620916297893-9a2b2cc1bb45?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "An overnight wash-off mask with propolis and royal jelly for a glowing morning complexion.",
      ingredients: "Honey Extract, Propolis Extract, Royal Jelly, Hyaluronic Acid.",
      howToUse: "As the last step of your evening routine, apply a thin layer. Rinse in the morning.",
      volume: "80ml",
      skinTypes: ["dry", "normal"],
      concerns: ["hydration", "brightening"],
      rating: "4.79",
      reviewCount: 387,
      isNew: true,
      popularity: 75,
    },
    {
      slug: "velvet-cushion-compact",
      name: "Velvet Cushion Compact",
      koreanName: "벨벳 쿠션 컴팩트",
      brand: "Soomu",
      categorySlug: "makeup",
      price: "46.00",
      imageUrl:
        "https://images.unsplash.com/photo-1522335789203-aaa2da3a7ed4?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1522335789203-aaa2da3a7ed4?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A skin-fusing cushion compact with SPF 35, ceramides, and a satin-velvet finish in 8 shades.",
      ingredients: "Niacinamide, Ceramide Complex, Pearl Powder, Hyaluronic Acid.",
      howToUse: "Press the puff into the cushion. Tap onto skin in light layers.",
      volume: "15g + 15g refill",
      skinTypes: ["all"],
      concerns: ["brightening", "hydration"],
      rating: "4.83",
      reviewCount: 661,
      isBestseller: true,
      popularity: 89,
    },
    {
      slug: "peony-lip-tint",
      name: "Peony Petal Lip Tint",
      koreanName: "작약 립 틴트",
      brand: "Yuja Lab",
      categorySlug: "makeup",
      price: "18.00",
      imageUrl:
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=1200&q=80",
      ],
      description:
        "A blurred-lip tint with hyaluronic acid in six romantic shades from peony pink to sun-warmed terracotta.",
      ingredients: "Sodium Hyaluronate, Vitamin E, Squalane, Plant Pigments.",
      howToUse: "Dab onto bare lips. Press lips together for a soft watercolor wash.",
      volume: "4ml",
      skinTypes: ["all"],
      concerns: ["hydration"],
      rating: "4.76",
      reviewCount: 998,
      isNew: true,
      popularity: 84,
    },
  ];
  const inserted = await db
    .insert(productsTable)
    .values(products)
    .returning({ id: productsTable.id, slug: productsTable.slug });
  const slugToId = new Map(inserted.map((p) => [p.slug, p.id]));

  const reviews = [
    {
      productSlug: "hanbang-glow-ampoule",
      author: "Hyejin K.",
      rating: 5,
      title: "Glass skin in 2 weeks",
      body: "The texture is like silk water. My pigmentation has visibly faded.",
      skinType: "combination",
    },
    {
      productSlug: "hanbang-glow-ampoule",
      author: "Maya R.",
      rating: 5,
      title: "Worth every won",
      body: "Layers beautifully under sunscreen and makeup.",
      skinType: "dry",
    },
    {
      productSlug: "snow-petal-cleansing-oil",
      author: "Sora P.",
      rating: 5,
      title: "Melts everything",
      body: "Removes my heaviest SPF without stinging my eyes.",
      skinType: "sensitive",
    },
    {
      productSlug: "dewdrop-essence-toner",
      author: "Lina M.",
      rating: 5,
      title: "Hydration miracle",
      body: "I do the 7-skin method with this and my skin glows for days.",
      skinType: "dry",
    },
    {
      productSlug: "petal-veil-sunscreen",
      author: "Eva G.",
      rating: 5,
      title: "Best sunscreen, period",
      body: "No white cast on my deeper skin tone. Disappears into the skin.",
      skinType: "normal",
    },
    {
      productSlug: "yuzu-glow-sheet-mask",
      author: "Bora L.",
      rating: 4,
      title: "Friday night ritual",
      body: "I do one every Friday night. Wakes up my dull skin.",
      skinType: "normal",
    },
    {
      productSlug: "centella-calm-ampoule",
      author: "Noa K.",
      rating: 5,
      title: "Calms my redness fast",
      body: "Within 30 seconds my skin stops feeling angry.",
      skinType: "sensitive",
    },
    {
      productSlug: "glass-veil-moisturizer",
      author: "Jia P.",
      rating: 5,
      title: "Pillowy and luminous",
      body: "Doesn't pill under SPF. My new desert-island moisturizer.",
      skinType: "combination",
    },
  ];
  await db.insert(reviewsTable).values(
    reviews
      .map((r) => {
        const id = slugToId.get(r.productSlug);
        if (!id) return null;
        return {
          productId: id,
          author: r.author,
          rating: r.rating,
          title: r.title,
          body: r.body,
          skinType: r.skinType,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null),
  );

  await db.insert(promoCodesTable).values([
    {
      code: "WELCOME10",
      description: "10% off your first order",
      discountType: "percent",
      discountValue: "10",
    },
    {
      code: "GLOW20",
      description: "20% off orders over $80",
      discountType: "percent",
      discountValue: "20",
      minSubtotal: "80",
    },
    {
      code: "FREESHIP",
      description: "$6.95 off shipping",
      discountType: "amount",
      discountValue: "6.95",
    },
  ]);

  await db.insert(faqsTable).values([
    {
      category: "Orders",
      question: "When will my order ship?",
      answer:
        "Orders placed before 3pm KST ship same-day. International orders typically arrive in 5-9 business days.",
      sortOrder: 1,
    },
    {
      category: "Orders",
      question: "Can I edit my order after placing it?",
      answer:
        "Reach out within 30 minutes via the Contact form and we'll do our best — once an order enters our warehouse it can't be changed.",
      sortOrder: 2,
    },
    {
      category: "Shipping",
      question: "Do you ship internationally?",
      answer:
        "Yes — Soomu ships to 60+ countries. Duties and import fees may apply at delivery.",
      sortOrder: 3,
    },
    {
      category: "Shipping",
      question: "Is shipping free?",
      answer:
        "Standard shipping is free on orders over $50. Express options are available at checkout.",
      sortOrder: 4,
    },
    {
      category: "Returns",
      question: "What is your return policy?",
      answer:
        "Unopened products may be returned within 30 days. For hygiene reasons, opened skincare cannot be returned.",
      sortOrder: 5,
    },
    {
      category: "Products",
      question: "Are your products cruelty-free?",
      answer:
        "Every product on Soomu is cruelty-free, and most are vegan. Look for the leaf icon on each product page.",
      sortOrder: 6,
    },
    {
      category: "Products",
      question: "Where are your products made?",
      answer:
        "All formulas are made in South Korea by family-run cosmetic ateliers we've personally vetted.",
      sortOrder: 7,
    },
    {
      category: "Account",
      question: "Do I need an account to order?",
      answer:
        "No — guest checkout is welcome. An account just helps you reorder and track your shipments.",
      sortOrder: 8,
    },
  ]);

  console.log("Seeded.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
