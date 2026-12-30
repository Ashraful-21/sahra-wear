export const DEMO_FLASH_SALE = {
  id: "demo-flash-1",
  slug: "desert-evening-flash",
  titleEn: "Evening Flash Sale — Up to 20% Off",
  titleAr: "تخفيضات المساء السريعة — خصم حتى 20%",
  discountPct: 20,
  startsAt: "2026-01-01T00:00:00.000Z",
  endsAt: "2027-01-05T23:59:59.000Z",
  href: "/collections/sale",
};

export const DEMO_BUNDLES = [
  {
    id: "bundle-1",
    slug: "abaya-sheyla-duo",
    titleEn: "Abaya & Sheyla Duo",
    titleAr: "ثنائي العباية والشيلة",
    descriptionEn:
      "Pair our Sand Linen Open Abaya with the Terracotta Silk-Blend Sheyla and save 15%.",
    descriptionAr:
      "اجمع بين عباية الكتان الرملية وشيلة الحرير بلون التراكوتا مع خصم 15%.",
    discountPct: 15,
    originalTotalFils: 87500,
    bundleTotalFils: 74375,
    imageUrl:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    productSlugs: ["sand-linen-open-abaya", "terracotta-silk-blend-sheyla"],
  },
  {
    id: "bundle-2",
    slug: "eid-family-edit",
    titleEn: "Eid Family Capsule",
    titleAr: "مجموعة العائلة للعيد",
    descriptionEn:
      "Classic Men’s Kandura paired with Boys’ Cotton Kandura — curated for effortless Eid mornings.",
    descriptionAr:
      "كندورة رجالية كلاسيكية مع كندورة قطنية للأولاد بخصم 12% لإطلالة عيد متكاملة.",
    discountPct: 12,
    originalTotalFils: 61500,
    bundleTotalFils: 54120,
    imageUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    productSlugs: ["classic-emirati-cotton-kandura", "kids-boys-classic-kandura"],
  },
  {
    id: "bundle-3",
    slug: "ramadan-gift-box-set",
    titleEn: "Ramadan Gift Box Trio",
    titleAr: "صندوق هدايا رمضان",
    descriptionEn:
      "Prayer Dress & Travel Mat Set, Oud Fabric Mist, and our Luxury Gift Box — save 15%.",
    descriptionAr:
      "طقم ثوب وسجادة الصلاة مع معطر الأقمشة بالعود وصندوق الهدايا الفاخر بخصم 15%.",
    discountPct: 15,
    originalTotalFils: 49500,
    bundleTotalFils: 42075,
    imageUrl:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    productSlugs: [
      "ramadan-prayer-dress-mat-set",
      "oud-bakhoor-fabric-mist",
      "luxury-gift-box-addon",
    ],
  },
  {
    id: "bundle-4",
    slug: "mens-eid-trio",
    titleEn: "Men’s Eid Trio",
    titleAr: "ثلاثي العيد للرجال",
    descriptionEn:
      "Classic Emirati Kandura paired with Ghutra & Agal Set and Oud Fabric Mist.",
    descriptionAr:
      "كندورة إماراتية كلاسيكية مع طقم الغترة والعقال ومعطر الأقمشة بالعود.",
    discountPct: 12,
    originalTotalFils: 74500,
    bundleTotalFils: 65560,
    imageUrl:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
    productSlugs: [
      "classic-emirati-cotton-kandura",
      "ghutra-agal-classic-set",
      "oud-bakhoor-fabric-mist",
    ],
  },
];

export const DEMO_LOOKS = [
  {
    id: "look-1",
    slug: "dunes-at-dusk",
    titleEn: "Dunes at Dusk",
    titleAr: "الكثبان عند الغروب",
    descriptionEn: "Tonal sand linen layered with warm terracotta silk.",
    descriptionAr: "كتان رملي متناسق مع لمسة حرير بلون التراكوتا الدافئ.",
    imageUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    items: [
      { slug: "dune-pleated-modest-dress", labelEn: "Dune Pleated Dress", labelAr: "فستان الكثبان" },
      { slug: "terracotta-silk-blend-sheyla", labelEn: "Terracotta Sheyla", labelAr: "شيلة تراكوتا" },
      { slug: "structured-sand-tote-bag", labelEn: "Sand Leather Tote", labelAr: "حقيبة جلدية رملية" },
    ],
  },
  {
    id: "look-2",
    slug: "heritage-minimalist",
    titleEn: "Heritage Minimalist",
    titleAr: "بساطة التراث",
    descriptionEn: "Tailored Emirati staples paired with understated neutrals.",
    descriptionAr: "قطع إماراتية كلاسيكية مع ألوان محايدة هادئة.",
    imageUrl:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
    items: [
      { slug: "classic-emirati-cotton-kandura", labelEn: "Cotton Kandura", labelAr: "كندورة قطن" },
      { slug: "men-desert-linen-shirt", labelEn: "Desert Linen Shirt", labelAr: "قميص كتان" },
      { slug: "sahra-cotton-twill-cap", labelEn: "Twill Cap", labelAr: "قبعة قطنية" },
    ],
  },
];

export const DEMO_GIFT_CARDS = [
  {
    code: "SAHRA-GIFT-2026",
    balanceFils: 50000,
    initialBalanceFils: 50000,
    expiresAt: "2027-12-31T23:59:59.000Z",
    isActive: true,
  },
];
