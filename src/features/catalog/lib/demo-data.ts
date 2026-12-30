import {
  sortProductCards,
  type CatalogFilterParams,
  type ProductCardDto,
} from "./filters";

export interface DemoCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  parentSlug: string | null;
  sortOrder: number;
}

export interface DemoCollection {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  sortOrder: number;
}

export interface DemoBanner {
  id: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string | null;
  subtitleAr: string | null;
  ctaLabelEn: string | null;
  ctaLabelAr: string | null;
  ctaHref: string | null;
  imageUrl: string;
}

export interface DemoProduct extends ProductCardDto {
  materialEn: string | null;
  materialAr: string | null;
  careNotesEn: string | null;
  careNotesAr: string | null;
  collectionSlugs: string[];
  images: {
    id: string;
    url: string;
    altEn: string;
    altAr: string;
    isPrimary: boolean;
  }[];
}

export const DEMO_BANNER: DemoBanner = {
  id: "demo-banner-1",
  titleEn: "Quiet luxury shaped by sand, light, and heritage.",
  titleAr: "فخامة هادئة مستوحاة من الرمال والضوء والتراث.",
  subtitleEn:
    "Discover modest, traditional, and contemporary essentials tailored for women, men, and kids — delivered across all seven emirates.",
  subtitleAr:
    "اكتشف قطعاً محتشمة وتقليدية وعصرية للنساء والرجال والأطفال، مع توصيل لجميع الإمارات السبع.",
  ctaLabelEn: "Explore Collections",
  ctaLabelAr: "استكشف التشكيلات",
  ctaHref: "/collections/ramadan-eid",
  imageUrl:
    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1800&q=80",
};

/**
 * Curated online CDN fallback images (used only when API/DB does not return images).
 */
export const DEMO_DEPARTMENT_IMAGES: Record<
  "women" | "men" | "kids" | "accessories",
  string
> = {
  women:
    "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
  men:
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
  kids:
    "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
  accessories:
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
};

export const DEMO_CATEGORIES: DemoCategory[] = [
  {
    id: "cat-women",
    slug: "women",
    nameEn: "Women",
    nameAr: "النساء",
    descriptionEn: "Abayas, modest dresses, tops, bottoms, and co-ord sets.",
    descriptionAr: "عبايات، فساتين محتشمة، بلوزات، بناطيل، وأطقم متناسقة.",
    parentSlug: null,
    sortOrder: 1,
  },
  {
    id: "cat-women-abaya",
    slug: "women-abaya",
    nameEn: "Abaya",
    nameAr: "عبايات",
    descriptionEn: "Fluid open and closed abayas in linen, nidha, and silk blends.",
    descriptionAr: "عبايات مفتوحة ومغلقة من الكتان والندى ومزيج الحرير.",
    parentSlug: "women",
    sortOrder: 1,
  },
  {
    id: "cat-women-modest-dresses",
    slug: "women-modest-dresses",
    nameEn: "Modest Dresses",
    nameAr: "فساتين محتشمة",
    descriptionEn: "Breathable maxi silhouettes designed for effortless poise.",
    descriptionAr: "فساتين طويلة ناعمة ومريحة لإطلالة أنيقة في كل يوم.",
    parentSlug: "women",
    sortOrder: 2,
  },
  {
    id: "cat-women-tops",
    slug: "women-tops",
    nameEn: "Tops",
    nameAr: "بلوزات",
    descriptionEn: "Relaxed cotton and silk shirts tailored for layering.",
    descriptionAr: "بلوزات وقمصان من القطن والحرير بقصّات مريحة.",
    parentSlug: "women",
    sortOrder: 3,
  },
  {
    id: "cat-women-bottoms",
    slug: "women-bottoms",
    nameEn: "Bottoms",
    nameAr: "بناطيل وتنانير",
    descriptionEn: "Wide-leg linen trousers and flowing pleated skirts.",
    descriptionAr: "بناطيل واسعة من الكتان وتنانير انسيابية.",
    parentSlug: "women",
    sortOrder: 4,
  },
  {
    id: "cat-women-coord-sets",
    slug: "women-coord-sets",
    nameEn: "Co-ord Sets",
    nameAr: "أطقم متناسقة",
    descriptionEn: "Matched two-piece sets in tonal desert palettes.",
    descriptionAr: "أطقم من قطعتين بألوان الصحراء المتناسقة.",
    parentSlug: "women",
    sortOrder: 5,
  },
  {
    id: "cat-men",
    slug: "men",
    nameEn: "Men",
    nameAr: "الرجال",
    descriptionEn: "Kanduras, tailored shirts, relaxed t-shirts, and trousers.",
    descriptionAr: "كندورة، قمصان، تيشيرتات، وبناطيل بأناقة مريحة.",
    parentSlug: null,
    sortOrder: 2,
  },
  {
    id: "cat-men-kandura",
    slug: "men-kandura",
    nameEn: "Kandura",
    nameAr: "كندورة",
    descriptionEn: "Classic Emirati kanduras cut from Japanese-weave cotton.",
    descriptionAr: "كندورة إماراتية كلاسيكية من القطن الياباني الفاخر.",
    parentSlug: "men",
    sortOrder: 1,
  },
  {
    id: "cat-men-shirts",
    slug: "men-shirts",
    nameEn: "Shirts",
    nameAr: "قمصان",
    descriptionEn: "Crisp linen and poplin shirts suited to warm evenings.",
    descriptionAr: "قمصان كتان وبوبلين أنيقة للأجواء الدافئة.",
    parentSlug: "men",
    sortOrder: 2,
  },
  {
    id: "cat-men-tshirts",
    slug: "men-tshirts",
    nameEn: "T-shirts",
    nameAr: "تيشيرتات",
    descriptionEn: "Heavyweight organic cotton tees in earth tones.",
    descriptionAr: "تيشيرتات قطن عضوي بألوان ترابية هادئة.",
    parentSlug: "men",
    sortOrder: 3,
  },
  {
    id: "cat-men-trousers",
    slug: "men-trousers",
    nameEn: "Trousers",
    nameAr: "بناطيل",
    descriptionEn: "Relaxed pleated trousers with breathable drape.",
    descriptionAr: "بناطيل مريحة بكسرات ناعمة وقصّة أنيقة.",
    parentSlug: "men",
    sortOrder: 4,
  },
  {
    id: "cat-kids",
    slug: "kids",
    nameEn: "Kids",
    nameAr: "الأطفال",
    descriptionEn: "Soft, breathable modest and everyday pieces for girls and boys.",
    descriptionAr: "قطع ناعمة ومريحة ومحتشمة للبنات والأولاد.",
    parentSlug: null,
    sortOrder: 3,
  },
  {
    id: "cat-kids-girls",
    slug: "kids-girls",
    nameEn: "Girls",
    nameAr: "بنات",
    descriptionEn: "Gentle cotton dresses and festive sets for girls.",
    descriptionAr: "فساتين قطنية ناعمة وأطقم مناسبات للبنات.",
    parentSlug: "kids",
    sortOrder: 1,
  },
  {
    id: "cat-kids-boys",
    slug: "kids-boys",
    nameEn: "Boys",
    nameAr: "أولاد",
    descriptionEn: "Miniature kanduras and soft linen essentials for boys.",
    descriptionAr: "كندورة صغيرة وقطع كتان مريحة للأولاد.",
    parentSlug: "kids",
    sortOrder: 2,
  },
  {
    id: "cat-accessories",
    slug: "accessories",
    nameEn: "Accessories",
    nameAr: "الإكسسوارات",
    descriptionEn: "Sheylas, bags, belts, and caps in desert-inspired tones.",
    descriptionAr: "شيلات، حقائب، أحزمة، وقبعات بألوان الصحراء الدافئة.",
    parentSlug: null,
    sortOrder: 4,
  },
  {
    id: "cat-accessories-sheyla",
    slug: "accessories-sheyla",
    nameEn: "Sheyla",
    nameAr: "شيلة",
    descriptionEn: "Hand-rolled silk-blend and breathable modal sheylas.",
    descriptionAr: "شيلات من مزيج الحرير والمودال بأطراف ملفوفة يدوياً.",
    parentSlug: "accessories",
    sortOrder: 1,
  },
  {
    id: "cat-accessories-bags",
    slug: "accessories-bags",
    nameEn: "Bags",
    nameAr: "حقائب",
    descriptionEn: "Structured minimal totes and evening clutches.",
    descriptionAr: "حقائب يومية منظّمة وحقائب سهرة بسيطة.",
    parentSlug: "accessories",
    sortOrder: 2,
  },
  {
    id: "cat-accessories-belts",
    slug: "accessories-belts",
    nameEn: "Belts",
    nameAr: "أحزمة",
    descriptionEn: "Supple leather belts with brushed brass buckles.",
    descriptionAr: "أحزمة جلدية ناعمة بإبزيم نحاسي مطفي.",
    parentSlug: "accessories",
    sortOrder: 3,
  },
  {
    id: "cat-accessories-caps",
    slug: "accessories-caps",
    nameEn: "Caps",
    nameAr: "قبعات",
    descriptionEn: "Unstructured cotton twill caps in neutral tones.",
    descriptionAr: "قبعات قطنية بألوان محايدة مستوحاة من الرمال.",
    parentSlug: "accessories",
    sortOrder: 4,
  },
];

export const DEMO_COLLECTIONS: DemoCollection[] = [
  {
    id: "col-new-in",
    slug: "new-in",
    nameEn: "New In",
    nameAr: "وصلنا حديثاً",
    descriptionEn: "Freshly tailored pieces just added to the Sahra Wear house.",
    descriptionAr: "أحدث القطع المصممة بعناية لدار صحرا وير.",
    sortOrder: 1,
  },
  {
    id: "col-ramadan-eid",
    slug: "ramadan-eid",
    nameEn: "Ramadan & Eid",
    nameAr: "رمضان والعيد",
    descriptionEn: "Elevated modest silhouettes for gatherings and celebrations.",
    descriptionAr: "تصاميم محتشمة راقية للأمسيات والمناسبات المباركة.",
    sortOrder: 2,
  },
  {
    id: "col-national-day",
    slug: "national-day",
    nameEn: "National Day",
    nameAr: "اليوم الوطني",
    descriptionEn: "Heritage-inspired editions celebrating the spirit of the Emirates.",
    descriptionAr: "إصدارات مستوحاة من التراث احتفالاً بروح الإمارات.",
    sortOrder: 3,
  },
  {
    id: "col-summer",
    slug: "summer",
    nameEn: "Summer",
    nameAr: "الصيف",
    descriptionEn: "Lightweight linen and cotton crafted for UAE sunshine.",
    descriptionAr: "كتان وقطن خفيف مصمم لأجواء الصيف في الإمارات.",
    sortOrder: 4,
  },
  {
    id: "col-sale",
    slug: "sale",
    nameEn: "Sale",
    nameAr: "تخفيضات",
    descriptionEn: "Seasonal markdowns across signature Sahra Wear pieces.",
    descriptionAr: "عروض موسمية مختارة على أبرز تصاميم صحرا وير.",
    sortOrder: 5,
  },
];

function buildProduct(input: {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  materialEn: string;
  materialAr: string;
  careNotesEn: string;
  careNotesAr: string;
  categorySlug: string;
  categoryNameEn: string;
  categoryNameAr: string;
  collectionSlugs: string[];
  isFeatured: boolean;
  orderCount: number;
  createdAt: string;
  imageUrls?: string[];
  variants: {
    id: string;
    sku: string;
    size: string;
    colorNameEn: string;
    colorNameAr: string;
    colorHex: string;
    priceFils: number;
    compareAtPriceFils: number | null;
    stockQty: number;
  }[];
}): DemoProduct {
  const first = input.variants[0]!;
  const colorMap = new Map<
    string,
    { nameEn: string; nameAr: string; hex: string }
  >();
  const sizeSet = new Set<string>();
  let totalStock = 0;

  for (const v of input.variants) {
    totalStock += v.stockQty;
    sizeSet.add(v.size);
    if (!colorMap.has(v.colorNameEn)) {
      colorMap.set(v.colorNameEn, {
        nameEn: v.colorNameEn,
        nameAr: v.colorNameAr,
        hex: v.colorHex,
      });
    }
  }

  const urls = input.imageUrls ?? [];
  const images = urls.map((url, idx) => ({
    id: `${input.id}-img-${idx + 1}`,
    url,
    altEn: input.nameEn,
    altAr: input.nameAr,
    isPrimary: idx === 0,
  }));

  return {
    id: input.id,
    slug: input.slug,
    nameEn: input.nameEn,
    nameAr: input.nameAr,
    descriptionEn: input.descriptionEn,
    descriptionAr: input.descriptionAr,
    materialEn: input.materialEn,
    materialAr: input.materialAr,
    careNotesEn: input.careNotesEn,
    careNotesAr: input.careNotesAr,
    categorySlug: input.categorySlug,
    categoryNameEn: input.categoryNameEn,
    categoryNameAr: input.categoryNameAr,
    collectionSlugs: input.collectionSlugs,
    isFeatured: input.isFeatured,
    minPriceFils: Math.min(...input.variants.map((v) => v.priceFils)),
    compareAtPriceFils: first.compareAtPriceFils,
    totalStock,
    primaryImageUrl: urls[0] ?? null,
    primaryImageAltEn: input.nameEn,
    primaryImageAltAr: input.nameAr,
    colors: Array.from(colorMap.values()),
    sizes: Array.from(sizeSet),
    variants: input.variants,
    images,
    orderCount: input.orderCount,
    createdAt: input.createdAt,
  };
}

export const DEMO_PRODUCTS: DemoProduct[] = [
  buildProduct({
    id: "demo-p1",
    slug: "sand-linen-open-abaya",
    nameEn: "Sand Linen Open Abaya",
    nameAr: "عباية كتان مفتوحة بلون الرمل",
    descriptionEn:
      "Breathable Emirati-cut open abaya tailored from washed sand linen with subtle tonal piping. Designed to glide effortlessly over everyday or evening layers.",
    descriptionAr:
      "عباية مفتوحة بقصّة إماراتية مريحة مصنوعة من الكتان المغسول بلون الرمل مع تطريز ناعم. مثالية للإطلالات اليومية والمناسبات.",
    materialEn: "100% Washed Belgian Linen",
    materialAr: "كتان بلجيكي مغسول 100%",
    careNotesEn: "Dry clean recommended or gentle cold wash. Steam inside out.",
    careNotesAr: "يُفضّل التنظيف الجاف أو الغسيل البارد اللطيف. الكي بالبخار من الداخل.",
    categorySlug: "women-abaya",
    categoryNameEn: "Abaya",
    categoryNameAr: "عبايات",
    collectionSlugs: ["new-in", "ramadan-eid", "summer"],
    isFeatured: true,
    orderCount: 42,
    createdAt: "2026-12-25T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p1-1",
        sku: "SW-ABY-SND-52",
        size: "52",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 69000,
        compareAtPriceFils: 79000,
        stockQty: 14,
      },
      {
        id: "dv-p1-2",
        sku: "SW-ABY-SND-54",
        size: "54",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 69000,
        compareAtPriceFils: 79000,
        stockQty: 18,
      },
      {
        id: "dv-p1-3",
        sku: "SW-ABY-ESP-54",
        size: "54",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 69000,
        compareAtPriceFils: null,
        stockQty: 10,
      },
    ],
  }),
  buildProduct({
    id: "demo-p2",
    slug: "classic-emirati-cotton-kandura",
    nameEn: "Classic Emirati Cotton Kandura",
    nameAr: "كندورة إماراتية قطن كلاسيكية",
    descriptionEn:
      "Crisp Japanese-weave cotton kandura with minimal collar detailing, concealed placket, and tailored drape for year-round UAE comfort.",
    descriptionAr:
      "كندورة إماراتية من القطن الياباني الفاخر بياقة ناعمة وأزرار مخفية وتفصيل أنيق يناسب الأجواء اليومية والمناسبات.",
    materialEn: "Premium Japanese Cotton",
    materialAr: "قطن ياباني فاخر",
    careNotesEn: "Machine wash cold with similar colors. Warm iron.",
    careNotesAr: "غسيل آلي بارد مع ألوان مماثلة. كي بدرجة دافئة.",
    categorySlug: "men-kandura",
    categoryNameEn: "Kandura",
    categoryNameAr: "كندورة",
    collectionSlugs: ["new-in", "ramadan-eid", "national-day"],
    isFeatured: true,
    orderCount: 55,
    createdAt: "2026-12-24T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p2-1",
        sku: "SW-KND-WHT-56",
        size: "56",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 42000,
        compareAtPriceFils: null,
        stockQty: 22,
      },
      {
        id: "dv-p2-2",
        sku: "SW-KND-WHT-58",
        size: "58",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 42000,
        compareAtPriceFils: null,
        stockQty: 19,
      },
      {
        id: "dv-p2-3",
        sku: "SW-KND-SND-58",
        size: "58",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 44000,
        compareAtPriceFils: null,
        stockQty: 11,
      },
    ],
  }),
  buildProduct({
    id: "demo-p3",
    slug: "terracotta-silk-blend-sheyla",
    nameEn: "Terracotta Silk-Blend Sheyla",
    nameAr: "شيلة حرير ممزوج بلون التراكوتا",
    descriptionEn:
      "Lightweight silk-blend sheyla finished with hand-rolled edges in warm terracotta. Stays gracefully in place without heaviness.",
    descriptionAr:
      "شيلة خفيفة من مزيج الحرير بأطراف ملفوفة يدوياً بلون التراكوتا الدافئ، ثابتة ومريحة طوال اليوم.",
    materialEn: "65% Mulberry Silk, 35% Modal",
    materialAr: "65% حرير، 35% مودال",
    careNotesEn: "Hand wash cold and air dry flat.",
    careNotesAr: "غسيل يدوي بارد والتجفيف بشكل مسطّح.",
    categorySlug: "accessories-sheyla",
    categoryNameEn: "Sheyla",
    categoryNameAr: "شيلة",
    collectionSlugs: ["new-in", "summer", "sale"],
    isFeatured: true,
    orderCount: 68,
    createdAt: "2026-12-23T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p3-1",
        sku: "SW-SHY-TER-OS",
        size: "One Size",
        colorNameEn: "Terracotta",
        colorNameAr: "تراكوتا",
        colorHex: "#B5653B",
        priceFils: 18500,
        compareAtPriceFils: 22000,
        stockQty: 30,
      },
      {
        id: "dv-p3-2",
        sku: "SW-SHY-SND-OS",
        size: "One Size",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 18500,
        compareAtPriceFils: 22000,
        stockQty: 25,
      },
    ],
  }),
  buildProduct({
    id: "demo-p4",
    slug: "dune-pleated-modest-dress",
    nameEn: "Dune Pleated Modest Dress",
    nameAr: "فستان محتشم بكسرات بلون الكثبان",
    descriptionEn:
      "Ankle-length modest dress crafted with softly gathered sleeves and an optional self-tie belt for graceful movement.",
    descriptionAr:
      "فستان محتشم طويل بأكمام ناعمة وحزام خصر اختياري يمنح انسيابية راقية في الحركة.",
    materialEn: "Crepe de Chine Blend",
    materialAr: "مزيج كريب ناعم",
    careNotesEn: "Gentle cycle cold or dry clean.",
    careNotesAr: "غسيل لطيف بارد أو تنظيف جاف.",
    categorySlug: "women-modest-dresses",
    categoryNameEn: "Modest Dresses",
    categoryNameAr: "فساتين محتشمة",
    collectionSlugs: ["new-in", "ramadan-eid"],
    isFeatured: true,
    orderCount: 31,
    createdAt: "2026-12-22T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p4-1",
        sku: "SW-DRS-DNE-S",
        size: "S",
        colorNameEn: "Dune",
        colorNameAr: "كثبان",
        colorHex: "#D9C7AE",
        priceFils: 54000,
        compareAtPriceFils: null,
        stockQty: 9,
      },
      {
        id: "dv-p4-2",
        sku: "SW-DRS-DNE-M",
        size: "M",
        colorNameEn: "Dune",
        colorNameAr: "كثبان",
        colorHex: "#D9C7AE",
        priceFils: 54000,
        compareAtPriceFils: null,
        stockQty: 12,
      },
      {
        id: "dv-p4-3",
        sku: "SW-DRS-ESP-L",
        size: "L",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 54000,
        compareAtPriceFils: null,
        stockQty: 6,
      },
    ],
  }),
  buildProduct({
    id: "demo-p5",
    slug: "espresso-linen-coord-set",
    nameEn: "Espresso Linen Co-ord Set",
    nameAr: "طقم كتان متناسق بلون الإسبريسو",
    descriptionEn:
      "Two-piece relaxed tunic and wide-leg trouser set tailored in breathable linen for effortless daytime polish.",
    descriptionAr:
      "طقم أنيق من قطعتين: تونيك مريح وبنطال واسع من الكتان المسامي لإطلالة يومية متكاملة.",
    materialEn: "100% Linen",
    materialAr: "كتان 100%",
    careNotesEn: "Wash cold inside out. Hang dry in shade.",
    careNotesAr: "غسيل بارد من الداخل. يُجفّف في الظل.",
    categorySlug: "women-coord-sets",
    categoryNameEn: "Co-ord Sets",
    categoryNameAr: "أطقم متناسقة",
    collectionSlugs: ["summer", "sale"],
    isFeatured: false,
    orderCount: 27,
    createdAt: "2026-12-20T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p5-1",
        sku: "SW-CRD-ESP-S",
        size: "S",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 49500,
        compareAtPriceFils: 58000,
        stockQty: 8,
      },
      {
        id: "dv-p5-2",
        sku: "SW-CRD-ESP-M",
        size: "M",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 49500,
        compareAtPriceFils: 58000,
        stockQty: 10,
      },
    ],
  }),
  buildProduct({
    id: "demo-p6",
    slug: "men-desert-linen-shirt",
    nameEn: "Desert Tailored Linen Shirt",
    nameAr: "قميص كتان رجالي بألوان الصحراء",
    descriptionEn:
      "Relaxed-fit band-collar shirt in airy linen, finished with mother-of-pearl buttons.",
    descriptionAr:
      "قميص رجالي بياقة مريحة من الكتان الخفيف مزوّد بأزرار صدفية طبيعية.",
    materialEn: "100% European Linen",
    materialAr: "كتان أوروبي 100%",
    careNotesEn: "Machine wash cold gentle cycle.",
    careNotesAr: "غسيل آلي بارد بدورة لطيفة.",
    categorySlug: "men-shirts",
    categoryNameEn: "Shirts",
    categoryNameAr: "قمصان",
    collectionSlugs: ["new-in", "summer"],
    isFeatured: false,
    orderCount: 38,
    createdAt: "2026-12-19T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p6-1",
        sku: "SW-SHRT-SND-M",
        size: "M",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 29500,
        compareAtPriceFils: null,
        stockQty: 16,
      },
      {
        id: "dv-p6-2",
        sku: "SW-SHRT-SND-L",
        size: "L",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 29500,
        compareAtPriceFils: null,
        stockQty: 14,
      },
    ],
  }),
  buildProduct({
    id: "demo-p7",
    slug: "men-pleated-sand-trousers",
    nameEn: "Relaxed Pleated Trousers",
    nameAr: "بنطال رجالي بكسرات مريحة",
    descriptionEn:
      "Softly structured cotton-twill trousers with a single front pleat and clean ankle drape.",
    descriptionAr:
      "بنطال قطن تويل بكسرة أمامية واحدة وقصّة مستقيمة مريحة.",
    materialEn: "98% Cotton, 2% Elastane",
    materialAr: "98% قطن، 2% إيلاستان",
    careNotesEn: "Machine wash cold.",
    careNotesAr: "غسيل آلي بارد.",
    categorySlug: "men-trousers",
    categoryNameEn: "Trousers",
    categoryNameAr: "بناطيل",
    collectionSlugs: ["national-day", "sale"],
    isFeatured: false,
    orderCount: 19,
    createdAt: "2026-12-18T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p7-1",
        sku: "SW-TRS-ESP-32",
        size: "32",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 31000,
        compareAtPriceFils: 36000,
        stockQty: 12,
      },
      {
        id: "dv-p7-2",
        sku: "SW-TRS-ESP-34",
        size: "34",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 31000,
        compareAtPriceFils: 36000,
        stockQty: 9,
      },
    ],
  }),
  buildProduct({
    id: "demo-p8",
    slug: "kids-girls-eid-cotton-dress",
    nameEn: "Girls Eid Embroidered Dress",
    nameAr: "فستان عيد قطني مطرّز للبنات",
    descriptionEn:
      "Soft breathable cotton dress with delicate desert-toned embroidery made for Eid celebrations and family gatherings.",
    descriptionAr:
      "فستان قطني ناعم بتطريز هادئ مستوحى من ألوان الصحراء، مثالي لأجواء العيد والمناسبات العائلية.",
    materialEn: "100% Organic Cotton",
    materialAr: "قطن عضوي 100%",
    careNotesEn: "Gentle wash cold.",
    careNotesAr: "غسيل لطيف بارد.",
    categorySlug: "kids-girls",
    categoryNameEn: "Girls",
    categoryNameAr: "بنات",
    collectionSlugs: ["ramadan-eid", "new-in"],
    isFeatured: false,
    orderCount: 24,
    createdAt: "2026-12-17T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p8-1",
        sku: "SW-KG-WHT-6Y",
        size: "6Y",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 22500,
        compareAtPriceFils: null,
        stockQty: 15,
      },
      {
        id: "dv-p8-2",
        sku: "SW-KG-WHT-8Y",
        size: "8Y",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 22500,
        compareAtPriceFils: null,
        stockQty: 11,
      },
    ],
  }),
  buildProduct({
    id: "demo-p9",
    slug: "kids-boys-classic-kandura",
    nameEn: "Boys Classic Cotton Kandura",
    nameAr: "كندورة قطن كلاسيكية للأولاد",
    descriptionEn:
      "Lightweight everyday and festive kandura tailored for comfort and active movement.",
    descriptionAr:
      "كندورة خفيفة ومريحة للأولاد مناسبة للعيد والمناسبات والارتداء اليومي.",
    materialEn: "100% Combed Cotton",
    materialAr: "قطن ممشط 100%",
    careNotesEn: "Machine wash cold.",
    careNotesAr: "غسيل آلي بارد.",
    categorySlug: "kids-boys",
    categoryNameEn: "Boys",
    categoryNameAr: "أولاد",
    collectionSlugs: ["ramadan-eid", "national-day"],
    isFeatured: false,
    orderCount: 29,
    createdAt: "2026-12-16T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p9-1",
        sku: "SW-KB-WHT-44",
        size: "44",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 19500,
        compareAtPriceFils: null,
        stockQty: 18,
      },
      {
        id: "dv-p9-2",
        sku: "SW-KB-WHT-46",
        size: "46",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 19500,
        compareAtPriceFils: null,
        stockQty: 14,
      },
    ],
  }),
  buildProduct({
    id: "demo-p10",
    slug: "structured-sand-tote-bag",
    nameEn: "Structured Sand Leather Tote",
    nameAr: "حقيبة جلدية منظّمة بلون الرمل",
    descriptionEn:
      "Minimalist everyday tote bag with tonal stitching, interior pocket, and magnetic closure.",
    descriptionAr:
      "حقيبة يد يومية بتصميم بسيط وأنيق مع جيب داخلي وإغلاق مغناطيسي.",
    materialEn: "Vegan Pebble Leather",
    materialAr: "جلد نباتي محبّب",
    careNotesEn: "Wipe clean with a soft dry cloth.",
    careNotesAr: "تُنظّف بقطعة قماش ناعمة وجافة.",
    categorySlug: "accessories-bags",
    categoryNameEn: "Bags",
    categoryNameAr: "حقائب",
    collectionSlugs: ["new-in", "summer"],
    isFeatured: false,
    orderCount: 21,
    createdAt: "2026-12-15T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p10-1",
        sku: "SW-BAG-SND-OS",
        size: "One Size",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 39000,
        compareAtPriceFils: null,
        stockQty: 8,
      },
    ],
  }),
  buildProduct({
    id: "demo-p11",
    slug: "minimal-espresso-leather-belt",
    nameEn: "Brushed Brass Leather Belt",
    nameAr: "حزام جلد بإبزيم نحاسي مطفي",
    descriptionEn:
      "Slender waist belt in rich espresso leather accented by a warm brushed-brass buckle.",
    descriptionAr:
      "حزام خصر رفيع من الجلد بلون الإسبريسو مع إبزيم نحاسي مطفي.",
    materialEn: "Full-Grain Leather",
    materialAr: "جلد طبيعي فاخر",
    careNotesEn: "Store flat away from direct heat.",
    careNotesAr: "يُحفظ بشكل مسطّح بعيداً عن الحرارة المباشرة.",
    categorySlug: "accessories-belts",
    categoryNameEn: "Belts",
    categoryNameAr: "أحزمة",
    collectionSlugs: ["sale"],
    isFeatured: false,
    orderCount: 15,
    createdAt: "2026-12-14T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p11-1",
        sku: "SW-BLT-ESP-SM",
        size: "S/M",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 16500,
        compareAtPriceFils: 21000,
        stockQty: 12,
      },
    ],
  }),
  buildProduct({
    id: "demo-p12",
    slug: "sahra-cotton-twill-cap",
    nameEn: "Sahra Unstructured Twill Cap",
    nameAr: "قبعة صحرا القطنية",
    descriptionEn:
      "Breathable washed cotton twill cap with tonal embroidered crest and adjustable strap.",
    descriptionAr:
      "قبعة مريحة من القطن المغسول بتطريز ناعم وحزام قابل للتعديل.",
    materialEn: "100% Cotton Twill",
    materialAr: "قطن تويل 100%",
    careNotesEn: "Spot clean with cool water.",
    careNotesAr: "تُنظّف موضعياً بماء بارد.",
    categorySlug: "accessories-caps",
    categoryNameEn: "Caps",
    categoryNameAr: "قبعات",
    collectionSlugs: ["summer", "national-day"],
    isFeatured: false,
    orderCount: 33,
    createdAt: "2026-12-13T10:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p12-1",
        sku: "SW-CAP-TER-OS",
        size: "One Size",
        colorNameEn: "Terracotta",
        colorNameAr: "تراكوتا",
        colorHex: "#B5653B",
        priceFils: 11500,
        compareAtPriceFils: null,
        stockQty: 25,
      },
      {
        id: "dv-p12-2",
        sku: "SW-CAP-SND-OS",
        size: "One Size",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 11500,
        compareAtPriceFils: null,
        stockQty: 20,
      },
    ],
  }),
  buildProduct({
    id: "demo-p13",
    slug: "pearl-trim-bisht-abaya",
    nameEn: "Pearl-Trim Bisht Abaya",
    nameAr: "عباية بشت مطرزة باللؤلؤ",
    descriptionEn:
      "Flowing silk-crepe bisht abaya accented with delicate hand-sewn pearl trim for Ramadan evenings and Eid gatherings.",
    descriptionAr:
      "عباية بشت انسيابية من الكريب الحريري مزينة بتطريز لؤلؤ يدوي لأمسيات رمضان والعيد.",
    materialEn: "Japanese Nidha Crepe",
    materialAr: "كريب ندى ياباني",
    careNotesEn: "Dry clean only.",
    careNotesAr: "تنظيف جاف فقط.",
    categorySlug: "women-abaya",
    categoryNameEn: "Abaya",
    categoryNameAr: "عبايات",
    collectionSlugs: ["ramadan-eid", "new-in"],
    isFeatured: true,
    orderCount: 47,
    createdAt: "2026-12-26T09:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p13-1",
        sku: "SW-ABY-PRL-52",
        size: "52",
        colorNameEn: "Warm Black",
        colorNameAr: "أسود دافئ",
        colorHex: "#241E1B",
        priceFils: 89000,
        compareAtPriceFils: 105000,
        stockQty: 10,
      },
      {
        id: "dv-p13-2",
        sku: "SW-ABY-PRL-54",
        size: "54",
        colorNameEn: "Warm Black",
        colorNameAr: "أسود دافئ",
        colorHex: "#241E1B",
        priceFils: 89000,
        compareAtPriceFils: 105000,
        stockQty: 12,
      },
    ],
  }),
  buildProduct({
    id: "demo-p14",
    slug: "essential-slip-inner-dress",
    nameEn: "Essential Abaya Slip Inner Dress",
    nameAr: "فستان داخلي ناعم للعباية",
    descriptionEn:
      "Lightweight, opaque, cooling jersey inner slip dress designed to pair effortlessly beneath any open abaya.",
    descriptionAr:
      "فستان داخلي خفيف وغير شفاف ومريح للارتداء تحت جميع العبايات المفتوحة.",
    materialEn: "Breathable Bamboo Jersey",
    materialAr: "جيرسي خيزران مسامي",
    careNotesEn: "Machine wash cold gentle.",
    careNotesAr: "غسيل آلي بارد بدورة لطيفة.",
    categorySlug: "women-modest-dresses",
    categoryNameEn: "Modest Dresses",
    categoryNameAr: "فساتين محتشمة",
    collectionSlugs: ["new-in", "summer"],
    isFeatured: false,
    orderCount: 84,
    createdAt: "2026-12-26T08:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p14-1",
        sku: "SW-INR-SND-S",
        size: "S",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 19500,
        compareAtPriceFils: null,
        stockQty: 30,
      },
      {
        id: "dv-p14-2",
        sku: "SW-INR-ESP-M",
        size: "M",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 19500,
        compareAtPriceFils: null,
        stockQty: 28,
      },
    ],
  }),
  buildProduct({
    id: "demo-p15",
    slug: "ramadan-prayer-dress-mat-set",
    nameEn: "Prayer Dress & Travel Mat Set",
    nameAr: "طقم ثوب صلاة وسجادة سفر",
    descriptionEn:
      "Soft breathable cotton prayer dress paired with a padded matching travel prayer mat inside a linen pouch.",
    descriptionAr:
      "ثوب صلاة قطني ناعم مع سجادة سفر مبطنة متناسقة داخل حقيبة كتان أنيقة.",
    materialEn: "100% Soft Cotton Poplin",
    materialAr: "قطن بوبلين ناعم 100%",
    careNotesEn: "Wash cold with like colors.",
    careNotesAr: "غسيل بارد مع ألوان مماثلة.",
    categorySlug: "women-coord-sets",
    categoryNameEn: "Co-ord Sets",
    categoryNameAr: "أطقم متناسقة",
    collectionSlugs: ["ramadan-eid", "new-in"],
    isFeatured: true,
    orderCount: 62,
    createdAt: "2026-12-25T16:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p15-1",
        sku: "SW-PRY-SND-OS",
        size: "One Size",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 28500,
        compareAtPriceFils: 33000,
        stockQty: 22,
      },
    ],
  }),
  buildProduct({
    id: "demo-p16",
    slug: "embroidered-emirati-jalabiya",
    nameEn: "Embroidered Emirati Jalabiya",
    nameAr: "جلابية إماراتية مطرزة",
    descriptionEn:
      "Heritage-inspired jalabiya featuring tonal desert embroidery for Eid, National Day, and family hosting.",
    descriptionAr:
      "جلابية تراثية أنيقة بتطريز صحراوي ناعم مثالية للعيد واليوم الوطني والمناسبات.",
    materialEn: "Silk-Cotton Blend",
    materialAr: "مزيج الحرير والقطن",
    careNotesEn: "Dry clean recommended.",
    careNotesAr: "يُفضّل التنظيف الجاف.",
    categorySlug: "women-modest-dresses",
    categoryNameEn: "Modest Dresses",
    categoryNameAr: "فساتين محتشمة",
    collectionSlugs: ["ramadan-eid", "national-day"],
    isFeatured: false,
    orderCount: 36,
    createdAt: "2026-12-25T14:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p16-1",
        sku: "SW-JLB-TER-M",
        size: "M",
        colorNameEn: "Terracotta",
        colorNameAr: "تراكوتا",
        colorHex: "#B5653B",
        priceFils: 59000,
        compareAtPriceFils: null,
        stockQty: 9,
      },
      {
        id: "dv-p16-2",
        sku: "SW-JLB-TER-L",
        size: "L",
        colorNameEn: "Terracotta",
        colorNameAr: "تراكوتا",
        colorHex: "#B5653B",
        priceFils: 59000,
        compareAtPriceFils: null,
        stockQty: 7,
      },
    ],
  }),
  buildProduct({
    id: "demo-p17",
    slug: "emirati-ceremonial-bisht",
    nameEn: "Ceremonial Emirati Bisht",
    nameAr: "بشت إماراتي فاخر للمناسبات",
    descriptionEn:
      "Lightweight wool-blend men's bisht with subtle gold-thread border for weddings, Eid prayers, and formal evenings.",
    descriptionAr:
      "بشت رجالي خفيف من مزيج الصوف بحواف ذهبية ناعمة للأعراس وصلاة العيد والمناسبات الرسمية.",
    materialEn: "Japanese Wool Blend",
    materialAr: "مزيج صوف ياباني",
    careNotesEn: "Dry clean only.",
    careNotesAr: "تنظيف جاف فقط.",
    categorySlug: "men-kandura",
    categoryNameEn: "Kandura",
    categoryNameAr: "كندورة",
    collectionSlugs: ["ramadan-eid", "national-day"],
    isFeatured: true,
    orderCount: 28,
    createdAt: "2026-12-25T12:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p17-1",
        sku: "SW-BST-ESP-58",
        size: "58",
        colorNameEn: "Espresso",
        colorNameAr: "إسبريسو",
        colorHex: "#3B2F2A",
        priceFils: 79000,
        compareAtPriceFils: 92000,
        stockQty: 8,
      },
    ],
  }),
  buildProduct({
    id: "demo-p18",
    slug: "ghutra-agal-classic-set",
    nameEn: "Classic Ghutra & Agal Set",
    nameAr: "طقم غترة وعقال كلاسيكي",
    descriptionEn:
      "Soft breathable cotton ghutra paired with a finely braided classic black agal.",
    descriptionAr:
      "غترة قطنية ناعمة ومريحة مع عقال أسود مجدول بعناية.",
    materialEn: "100% Swiss Cotton",
    materialAr: "قطن سويسري 100%",
    careNotesEn: "Hand wash cold and press lightly.",
    careNotesAr: "غسيل يدوي بارد وكي خفيف.",
    categorySlug: "accessories-caps",
    categoryNameEn: "Caps",
    categoryNameAr: "قبعات",
    collectionSlugs: ["ramadan-eid", "national-day"],
    isFeatured: false,
    orderCount: 51,
    createdAt: "2026-12-24T15:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p18-1",
        sku: "SW-GHT-WHT-58",
        size: "58",
        colorNameEn: "Warm White",
        colorNameAr: "أبيض دافئ",
        colorHex: "#FAF7F2",
        priceFils: 18000,
        compareAtPriceFils: null,
        stockQty: 26,
      },
    ],
  }),
  buildProduct({
    id: "demo-p19",
    slug: "organic-cotton-tee-3pack",
    nameEn: "Organic Cotton Tee (3-Pack)",
    nameAr: "تيشيرت قطن عضوي (طقم 3 قطع)",
    descriptionEn:
      "Heavyweight relaxed tees in sand, warm white, and espresso — everyday layering staples.",
    descriptionAr:
      "ثلاث تيشيرتات قطن عضوي فاخر بألوان الرمل والأبيض الدافئ والإسبريسو.",
    materialEn: "100% Organic Cotton (220gsm)",
    materialAr: "قطن عضوي 100%",
    careNotesEn: "Machine wash cold.",
    careNotesAr: "غسيل آلي بارد.",
    categorySlug: "men-tshirts",
    categoryNameEn: "T-shirts",
    categoryNameAr: "تيشيرتات",
    collectionSlugs: ["new-in", "summer"],
    isFeatured: false,
    orderCount: 44,
    createdAt: "2026-12-24T12:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p19-1",
        sku: "SW-TEE-3PK-M",
        size: "M",
        colorNameEn: "Desert Mix",
        colorNameAr: "ألوان الصحراء",
        colorHex: "#D9C7AE",
        priceFils: 21000,
        compareAtPriceFils: 26000,
        stockQty: 20,
      },
      {
        id: "dv-p19-2",
        sku: "SW-TEE-3PK-L",
        size: "L",
        colorNameEn: "Desert Mix",
        colorNameAr: "ألوان الصحراء",
        colorHex: "#D9C7AE",
        priceFils: 21000,
        compareAtPriceFils: 26000,
        stockQty: 18,
      },
    ],
  }),
  buildProduct({
    id: "demo-p20",
    slug: "magnetic-hijab-pins-set",
    nameEn: "Zero-Snag Magnetic Hijab Pins",
    nameAr: "دبابيس شيلة مغناطيسية (4 قطع)",
    descriptionEn:
      "Ultra-strong matte desert-toned magnetic pins that protect delicate silk sheylas from snags.",
    descriptionAr:
      "دبابيس مغناطيسية قوية تحافظ على شيلات الحرير من التمزق.",
    materialEn: "Brushed Brass & Neodymium",
    materialAr: "نحاس مطفي ومغناطيس قوي",
    careNotesEn: "Keep dry and store in pouch.",
    careNotesAr: "تُحفظ جافة داخل الحقيبة الصغيرة.",
    categorySlug: "accessories-sheyla",
    categoryNameEn: "Sheyla",
    categoryNameAr: "شيلة",
    collectionSlugs: ["new-in", "sale"],
    isFeatured: false,
    orderCount: 95,
    createdAt: "2026-12-23T18:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p20-1",
        sku: "SW-PIN-SET4-OS",
        size: "One Size",
        colorNameEn: "Desert Matte",
        colorNameAr: "ألوان مطفية",
        colorHex: "#B5653B",
        priceFils: 4500,
        compareAtPriceFils: null,
        stockQty: 60,
      },
    ],
  }),
  buildProduct({
    id: "demo-p21",
    slug: "oud-bakhoor-fabric-mist",
    nameEn: "Oud & Amber Fabric Mist (100ml)",
    nameAr: "معطر أقمشة بالعود والعنبر (100 مل)",
    descriptionEn:
      "Signature desert scent crafted for abayas, kanduras, and prayer mats. Subtle, warm, and long-lasting.",
    descriptionAr:
      "عطر صحراوي فاخر مخصص للعبايات والكندورة وسجادات الصلاة بثبات هادئ يدوم طويلاً.",
    materialEn: "Alcohol-free Water Base",
    materialAr: "تركيبة مائية خالية من الكحول",
    careNotesEn: "Mist lightly from 20 cm away.",
    careNotesAr: "يُرش بخفة من مسافة 20 سم.",
    categorySlug: "accessories-bags",
    categoryNameEn: "Bags",
    categoryNameAr: "حقائب",
    collectionSlugs: ["ramadan-eid", "new-in"],
    isFeatured: true,
    orderCount: 73,
    createdAt: "2026-12-23T15:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p21-1",
        sku: "SW-MST-OUD-100",
        size: "100ml",
        colorNameEn: "Amber",
        colorNameAr: "عنبر",
        colorHex: "#B5653B",
        priceFils: 14500,
        compareAtPriceFils: null,
        stockQty: 40,
      },
    ],
  }),
  buildProduct({
    id: "demo-p22",
    slug: "luxury-gift-box-addon",
    nameEn: "Sahra Luxury Gift Box & Card",
    nameAr: "صندوق هدايا صحرا الفاخر مع بطاقة",
    descriptionEn:
      "Rigid sand-textured keepsake box with ribbon, linen dust bag, and handwritten Eid or occasion greeting card.",
    descriptionAr:
      "صندوق هدايا فاخر بلون الرمل مع شريط وحقيبة كتان وبطاقة إهداء مكتوبة يدوياً.",
    materialEn: "Textured FSC Paper & Linen",
    materialAr: "ورق فاخر وكتان طبيعي",
    careNotesEn: "Specify greeting message at checkout.",
    careNotesAr: "أضف رسالة الإهداء في ملاحظات الطلب.",
    categorySlug: "accessories-bags",
    categoryNameEn: "Bags",
    categoryNameAr: "حقائب",
    collectionSlugs: ["ramadan-eid", "national-day"],
    isFeatured: false,
    orderCount: 58,
    createdAt: "2026-12-23T12:00:00.000Z",
    imageUrls: [
      "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
    ],
    variants: [
      {
        id: "dv-p22-1",
        sku: "SW-BOX-LUX-OS",
        size: "One Size",
        colorNameEn: "Sand",
        colorNameAr: "رملي",
        colorHex: "#E8DCC8",
        priceFils: 6500,
        compareAtPriceFils: null,
        stockQty: 50,
      },
    ],
  }),
];

export function filterDemoProducts(filters: CatalogFilterParams) {
  let list = [...DEMO_PRODUCTS];

  if (filters.categorySlug) {
    const childSlugs = DEMO_CATEGORIES.filter(
      (c) => c.parentSlug === filters.categorySlug,
    ).map((c) => c.slug);
    const allowed = new Set([filters.categorySlug, ...childSlugs]);
    list = list.filter((p) => allowed.has(p.categorySlug));
  }

  if (filters.collectionSlug) {
    list = list.filter((p) =>
      p.collectionSlugs.includes(filters.collectionSlug!),
    );
  }

  if (filters.q) {
    const q = filters.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        p.descriptionAr.toLowerCase().includes(q) ||
        p.categoryNameEn.toLowerCase().includes(q) ||
        p.categoryNameAr.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q)),
    );
  }

  if (filters.size) {
    list = list.filter((p) => p.sizes.includes(filters.size!));
  }

  if (filters.color) {
    const c = filters.color.toLowerCase();
    list = list.filter((p) =>
      p.colors.some(
        (col) =>
          col.nameEn.toLowerCase() === c || col.nameAr.toLowerCase() === c,
      ),
    );
  }

  if (filters.inStock) {
    list = list.filter((p) => p.totalStock > 0);
  }

  if (filters.minAed !== undefined) {
    const minFils = Math.round(filters.minAed * 100);
    list = list.filter((p) => p.minPriceFils >= minFils);
  }

  if (filters.maxAed !== undefined) {
    const maxFils = Math.round(filters.maxAed * 100);
    list = list.filter((p) => p.minPriceFils <= maxFils);
  }

  const sizeSet = new Set<string>();
  const colorMap = new Map<
    string,
    { nameEn: string; nameAr: string; hex: string }
  >();
  for (const p of list) {
    for (const s of p.sizes) sizeSet.add(s);
    for (const col of p.colors) colorMap.set(col.nameEn, col);
  }

  return {
    products: sortProductCards(list, filters.sort),
    availableSizes: Array.from(sizeSet).sort(),
    availableColors: Array.from(colorMap.values()),
  };
}

export function getDemoCategoryWithChildren(slug: string) {
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return null;
  const parent = cat.parentSlug
    ? DEMO_CATEGORIES.find((c) => c.slug === cat.parentSlug) ?? null
    : null;
  const children = DEMO_CATEGORIES.filter((c) => c.parentSlug === slug);
  return {
    ...cat,
    parent: parent
      ? { slug: parent.slug, nameEn: parent.nameEn, nameAr: parent.nameAr }
      : null,
    children: children.map((c) => ({
      id: c.id,
      slug: c.slug,
      nameEn: c.nameEn,
      nameAr: c.nameAr,
    })),
  };
}

export function getDemoCollectionBySlug(slug: string) {
  return DEMO_COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

export function getDemoProductDetailBySlug(slug: string) {
  const product = DEMO_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return null;
  const cat = DEMO_CATEGORIES.find((c) => c.slug === product.categorySlug);
  const parent = cat?.parentSlug
    ? DEMO_CATEGORIES.find((c) => c.slug === cat.parentSlug) ?? null
    : null;
  const related = DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.categorySlug === product.categorySlug,
  ).slice(0, 4);
  const fallbackRelated =
    related.length > 0
      ? related
      : DEMO_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  return {
    product: {
      id: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      descriptionEn: product.descriptionEn,
      descriptionAr: product.descriptionAr,
      materialEn: product.materialEn,
      materialAr: product.materialAr,
      careNotesEn: product.careNotesEn,
      careNotesAr: product.careNotesAr,
      category: {
        id: cat?.id ?? product.categorySlug,
        slug: product.categorySlug,
        nameEn: product.categoryNameEn,
        nameAr: product.categoryNameAr,
        parent: parent
          ? { slug: parent.slug, nameEn: parent.nameEn, nameAr: parent.nameAr }
          : null,
      },
      variants: product.variants,
      images: product.images,
    },
    related: fallbackRelated,
  };
}
