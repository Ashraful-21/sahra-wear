import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { Pool } from "pg";
import {
  CouponType,
  Emirate,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  ReviewStatus,
} from "../src/generated/prisma/client";
import { ROLES } from "../src/lib/permissions";
import { extractVatFils } from "../src/lib/utils";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before running seed.");
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const DEV_PASSWORD =
  process.env.SEED_SUPER_ADMIN_PASSWORD ?? "SahraWear!Dev2026";

async function seedUsers() {
  const passwordHash = await hashPassword(DEV_PASSWORD);

  const usersToSeed = [
    {
      email: process.env.SEED_SUPER_ADMIN_EMAIL ?? "admin@sahrawear.ae",
      name: "Sahra Super Admin",
      role: ROLES.SUPER_ADMIN,
      phoneNumber: "+971500000001",
      preferredLocale: "en",
    },
    {
      email: "manager@sahrawear.ae",
      name: "Layla Al Mansoori",
      role: ROLES.MANAGER,
      phoneNumber: "+971500000002",
      preferredLocale: "en",
    },
    {
      email: "orders@sahrawear.ae",
      name: "Omar Al Hashimi",
      role: ROLES.ORDER_STAFF,
      phoneNumber: "+971500000003",
      preferredLocale: "ar",
    },
    {
      email: "customer@sahrawear.ae",
      name: "Noura Al Suwaidi",
      role: ROLES.CUSTOMER,
      phoneNumber: "+971500000004",
      preferredLocale: "ar",
    },
  ];

  const seededUsers = new Map<string, string>();

  for (const entry of usersToSeed) {
    const user = await prisma.user.upsert({
      where: { email: entry.email },
      update: {
        name: entry.name,
        role: entry.role,
        phoneNumber: entry.phoneNumber,
        phoneNumberVerified: true,
        emailVerified: true,
      },
      create: {
        email: entry.email,
        name: entry.name,
        role: entry.role,
        phoneNumber: entry.phoneNumber,
        phoneNumberVerified: true,
        emailVerified: true,
        preferredLocale: entry.preferredLocale,
      },
    });

    await prisma.account.upsert({
      where: {
        providerId_accountId: {
          providerId: "credential",
          accountId: user.id,
        },
      },
      update: {
        password: passwordHash,
      },
      create: {
        providerId: "credential",
        accountId: user.id,
        userId: user.id,
        password: passwordHash,
      },
    });

    seededUsers.set(entry.role, user.id);
  }

  return seededUsers;
}

async function seedCategories() {
  const departments = [
    {
      slug: "women",
      nameEn: "Women",
      nameAr: "النساء",
      sortOrder: 1,
      children: [
        { slug: "women-abaya", nameEn: "Abaya", nameAr: "عبايات", sortOrder: 1 },
        {
          slug: "women-modest-dresses",
          nameEn: "Modest Dresses",
          nameAr: "فساتين محتشمة",
          sortOrder: 2,
        },
        { slug: "women-tops", nameEn: "Tops", nameAr: "بلوزات", sortOrder: 3 },
        {
          slug: "women-bottoms",
          nameEn: "Bottoms",
          nameAr: "بناطيل وتنانير",
          sortOrder: 4,
        },
        {
          slug: "women-coord-sets",
          nameEn: "Co-ord Sets",
          nameAr: "أطقم متناسقة",
          sortOrder: 5,
        },
      ],
    },
    {
      slug: "men",
      nameEn: "Men",
      nameAr: "الرجال",
      sortOrder: 2,
      children: [
        { slug: "men-kandura", nameEn: "Kandura", nameAr: "كندورة", sortOrder: 1 },
        { slug: "men-shirts", nameEn: "Shirts", nameAr: "قمصان", sortOrder: 2 },
        {
          slug: "men-tshirts",
          nameEn: "T-shirts",
          nameAr: "تيشيرتات",
          sortOrder: 3,
        },
        {
          slug: "men-trousers",
          nameEn: "Trousers",
          nameAr: "بناطيل",
          sortOrder: 4,
        },
      ],
    },
    {
      slug: "kids",
      nameEn: "Kids",
      nameAr: "الأطفال",
      sortOrder: 3,
      children: [
        { slug: "kids-girls", nameEn: "Girls", nameAr: "بنات", sortOrder: 1 },
        { slug: "kids-boys", nameEn: "Boys", nameAr: "أولاد", sortOrder: 2 },
      ],
    },
    {
      slug: "accessories",
      nameEn: "Accessories",
      nameAr: "الإكسسوارات",
      sortOrder: 4,
      children: [
        {
          slug: "accessories-sheyla",
          nameEn: "Sheyla",
          nameAr: "شيلة",
          sortOrder: 1,
        },
        {
          slug: "accessories-bags",
          nameEn: "Bags",
          nameAr: "حقائب",
          sortOrder: 2,
        },
        {
          slug: "accessories-belts",
          nameEn: "Belts",
          nameAr: "أحزمة",
          sortOrder: 3,
        },
        {
          slug: "accessories-caps",
          nameEn: "Caps",
          nameAr: "قبعات",
          sortOrder: 4,
        },
      ],
    },
  ];

  const categoryIds = new Map<string, string>();

  for (const dept of departments) {
    const parent = await prisma.category.upsert({
      where: { slug: dept.slug },
      update: {
        nameEn: dept.nameEn,
        nameAr: dept.nameAr,
        sortOrder: dept.sortOrder,
        isActive: true,
      },
      create: {
        slug: dept.slug,
        nameEn: dept.nameEn,
        nameAr: dept.nameAr,
        sortOrder: dept.sortOrder,
        isActive: true,
      },
    });
    categoryIds.set(dept.slug, parent.id);

    for (const child of dept.children) {
      const sub = await prisma.category.upsert({
        where: { slug: child.slug },
        update: {
          nameEn: child.nameEn,
          nameAr: child.nameAr,
          parentId: parent.id,
          sortOrder: child.sortOrder,
          isActive: true,
        },
        create: {
          slug: child.slug,
          nameEn: child.nameEn,
          nameAr: child.nameAr,
          parentId: parent.id,
          sortOrder: child.sortOrder,
          isActive: true,
        },
      });
      categoryIds.set(child.slug, sub.id);
    }
  }

  return categoryIds;
}

async function seedCollections() {
  const items = [
    { slug: "new-in", nameEn: "New In", nameAr: "وصلنا حديثاً", sortOrder: 1 },
    {
      slug: "ramadan-eid",
      nameEn: "Ramadan & Eid",
      nameAr: "رمضان والعيد",
      sortOrder: 2,
    },
    {
      slug: "national-day",
      nameEn: "National Day",
      nameAr: "اليوم الوطني",
      sortOrder: 3,
    },
    { slug: "summer", nameEn: "Summer", nameAr: "الصيف", sortOrder: 4 },
    { slug: "sale", nameEn: "Sale", nameAr: "تخفيضات", sortOrder: 5 },
  ];

  const ids = new Map<string, string>();
  for (const item of items) {
    const col = await prisma.collection.upsert({
      where: { slug: item.slug },
      update: {
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        sortOrder: item.sortOrder,
        isActive: true,
      },
      create: {
        slug: item.slug,
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        sortOrder: item.sortOrder,
        isActive: true,
      },
    });
    ids.set(item.slug, col.id);
  }
  return ids;
}

async function seedProducts(
  categoryIds: Map<string, string>,
  collectionIds: Map<string, string>,
) {
  const sampleProducts = [
    {
      slug: "sand-linen-open-abaya",
      nameEn: "Sand Linen Open Abaya",
      nameAr: "عباية كتان مفتوحة بلون الرمل",
      descriptionEn:
        "Breathable Emirati-cut open abaya tailored from washed sand linen with subtle tonal piping.",
      descriptionAr:
        "عباية مفتوحة بقصّة إماراتية مريحة مصنوعة من الكتان المغسول بلون الرمل مع تطريز ناعم.",
      materialEn: "100% Washed Linen",
      materialAr: "كتان طبيعي 100%",
      categorySlug: "women-abaya",
      collectionSlugs: ["new-in", "ramadan-eid", "summer"],
      isFeatured: true,
      variants: [
        {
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
    },
    {
      slug: "classic-emirati-cotton-kandura",
      nameEn: "Classic Emirati Cotton Kandura",
      nameAr: "كندورة إماراتية قطن كلاسيكية",
      descriptionEn:
        "Crisp Japanese-weave cotton kandura with minimal collar detailing and tailored drape.",
      descriptionAr:
        "كندورة إماراتية من القطن الفاخر بياقة ناعمة وتفصيل أنيق يناسب الأجواء اليومية والمناسبات.",
      materialEn: "Premium Japanese Cotton",
      materialAr: "قطن ياباني فاخر",
      categorySlug: "men-kandura",
      collectionSlugs: ["new-in", "ramadan-eid"],
      isFeatured: true,
      variants: [
        {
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
          sku: "SW-KND-WHT-58",
          size: "58",
          colorNameEn: "Warm White",
          colorNameAr: "أبيض دافئ",
          colorHex: "#FAF7F2",
          priceFils: 42000,
          compareAtPriceFils: null,
          stockQty: 19,
        },
      ],
    },
    {
      slug: "terracotta-silk-blend-sheyla",
      nameEn: "Terracotta Silk-Blend Sheyla",
      nameAr: "شيلة حرير ممزوج بلون التراكوتا",
      descriptionEn:
        "Lightweight silk-blend sheyla finished with hand-rolled edges in warm terracotta.",
      descriptionAr:
        "شيلة خفيفة من مزيج الحرير بأطراف ملفوفة يدوياً بلون التراكوتا الدافئ.",
      materialEn: "65% Silk, 35% Modal",
      materialAr: "65% حرير، 35% مودال",
      categorySlug: "accessories-sheyla",
      collectionSlugs: ["new-in", "summer", "sale"],
      isFeatured: true,
      variants: [
        {
          sku: "SW-SHY-TER-OS",
          size: "One Size",
          colorNameEn: "Terracotta",
          colorNameAr: "تراكوتا",
          colorHex: "#B5653B",
          priceFils: 18500,
          compareAtPriceFils: 22000,
          stockQty: 30,
        },
      ],
    },
  ];

  const createdProducts = new Map<string, { id: string; firstVariantId: string }>();

  for (const data of sampleProducts) {
    const categoryId = categoryIds.get(data.categorySlug);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { slug: data.slug },
      update: {
        nameEn: data.nameEn,
        nameAr: data.nameAr,
        descriptionEn: data.descriptionEn,
        descriptionAr: data.descriptionAr,
        materialEn: data.materialEn,
        materialAr: data.materialAr,
        categoryId,
        isFeatured: data.isFeatured,
        isActive: true,
      },
      create: {
        slug: data.slug,
        nameEn: data.nameEn,
        nameAr: data.nameAr,
        descriptionEn: data.descriptionEn,
        descriptionAr: data.descriptionAr,
        materialEn: data.materialEn,
        materialAr: data.materialAr,
        categoryId,
        isFeatured: data.isFeatured,
        isActive: true,
      },
    });

    for (const colSlug of data.collectionSlugs) {
      const collectionId = collectionIds.get(colSlug);
      if (!collectionId) continue;
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: product.id,
            collectionId,
          },
        },
        update: {},
        create: {
          productId: product.id,
          collectionId,
        },
      });
    }

    let firstVariantId = "";
    for (const v of data.variants) {
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          priceFils: v.priceFils,
          compareAtPriceFils: v.compareAtPriceFils,
          stockQty: v.stockQty,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          size: v.size,
          colorNameEn: v.colorNameEn,
          colorNameAr: v.colorNameAr,
          colorHex: v.colorHex,
          priceFils: v.priceFils,
          compareAtPriceFils: v.compareAtPriceFils,
          stockQty: v.stockQty,
        },
      });
      if (!firstVariantId) firstVariantId = variant.id;
    }

    createdProducts.set(data.slug, { id: product.id, firstVariantId });
  }

  return createdProducts;
}

async function seedCommerce(
  users: Map<string, string>,
  products: Map<string, { id: string; firstVariantId: string }>,
) {
  const customerId = users.get(ROLES.CUSTOMER);
  if (!customerId) return;

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: { isActive: true },
    create: {
      code: "WELCOME10",
      descriptionEn: "10% off your first Sahra Wear order",
      descriptionAr: "خصم 10% على طلبك الأول من صحرا وير",
      type: CouponType.PERCENTAGE,
      value: 10,
      minOrderFils: 20000,
      perUserLimit: 1,
      isActive: true,
    },
  });

  const existingAddr = await prisma.address.findFirst({
    where: { userId: customerId, isDefault: true },
  });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: customerId,
        label: "Home",
        fullName: "Noura Al Suwaidi",
        phoneNumber: "+971500000004",
        emirate: Emirate.DUBAI,
        city: "Dubai",
        area: "Jumeirah 2",
        street: "Al Wasl Road",
        building: "Villa 14",
        isDefault: true,
      },
    });
  }

  const abaya = products.get("sand-linen-open-abaya");
  if (abaya) {
    const subtotalFils = 69000;
    const totalFils = subtotalFils;
    const vatFils = extractVatFils(totalFils);

    await prisma.order.upsert({
      where: { orderNumber: "SW-2026-0001" },
      update: {},
      create: {
        orderNumber: "SW-2026-0001",
        userId: customerId,
        status: OrderStatus.DELIVERED,
        currency: "AED",
        subtotalFils,
        discountFils: 0,
        shippingFils: 0,
        vatFils,
        totalFils,
        shippingName: "Noura Al Suwaidi",
        shippingPhone: "+971500000004",
        shippingEmirate: Emirate.DUBAI,
        shippingCity: "Dubai",
        shippingArea: "Jumeirah 2",
        shippingStreet: "Al Wasl Road",
        shippingBuild: "Villa 14",
        items: {
          create: {
            productId: abaya.id,
            variantId: abaya.firstVariantId,
            productNameEn: "Sand Linen Open Abaya",
            productNameAr: "عباية كتان مفتوحة بلون الرمل",
            sku: "SW-ABY-SND-52",
            size: "52",
            colorNameEn: "Sand",
            colorNameAr: "رملي",
            unitPriceFils: 69000,
            quantity: 1,
            lineTotalFils: 69000,
          },
        },
        payments: {
          create: {
            provider: "stripe",
            providerReference: "pi_seed_sahra_0001",
            method: PaymentMethod.CARD,
            status: PaymentStatus.CAPTURED,
            amountFils: totalFils,
            currency: "AED",
            paidAt: new Date(),
          },
        },
      },
    });

    await prisma.review.upsert({
      where: {
        productId_userId: {
          productId: abaya.id,
          userId: customerId,
        },
      },
      update: {},
      create: {
        productId: abaya.id,
        userId: customerId,
        rating: 5,
        title: "Beautiful drape and breathable fabric",
        body: "Perfect weight for Dubai weather. True to size and thoughtfully packaged.",
        verifiedPurchase: true,
        status: ReviewStatus.APPROVED,
      },
    });
  }

  const existingBanner = await prisma.homeBanner.findFirst();
  if (!existingBanner) {
    await prisma.homeBanner.create({
      data: {
        titleEn: "Quiet luxury shaped by sand, light, and heritage.",
        titleAr: "فخامة هادئة مستوحاة من الرمال والضوء والتراث.",
        subtitleEn:
          "Discover modest, traditional, and contemporary essentials tailored for women, men, and kids — delivered across all seven emirates.",
        subtitleAr:
          "اكتشف قطعاً محتشمة وتقليدية وعصرية للنساء والرجال والأطفال، مع توصيل لجميع الإمارات السبع.",
        ctaLabelEn: "Explore Collections",
        ctaLabelAr: "استكشف التشكيلات",
        ctaHref: "/#collections",
        imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        sortOrder: 0,
        isActive: true,
      },
    });
  }
}

async function main() {
  console.log("Seeding Sahra Wear database...");
  const users = await seedUsers();
  const categories = await seedCategories();
  const collections = await seedCollections();
  const products = await seedProducts(categories, collections);
  await seedCommerce(users, products);
  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
