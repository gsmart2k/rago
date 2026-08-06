import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { PrismaClient, StylePreference, StrapType, Movement, VisualTone, UserRole } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { BRANDS } from "../src/lib/catalog/brands";
import { COLLECTIONS } from "../src/lib/catalog/collections";
import { CATEGORIES } from "../src/lib/catalog/categories";
import { PRODUCTS } from "../src/lib/catalog/products";
import { REVIEWS_BY_PRODUCT } from "../src/lib/catalog/reviews";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const STYLE_TAG_MAP: Record<string, StylePreference> = {
  Minimal: StylePreference.MINIMAL,
  Classic: StylePreference.CLASSIC,
  "Sport Luxury": StylePreference.SPORT_LUXURY,
  Vintage: StylePreference.VINTAGE,
  Modern: StylePreference.MODERN,
};

const STRAP_TYPE_MAP: Record<string, StrapType> = {
  Leather: StrapType.LEATHER,
  Steel: StrapType.STEEL,
  Rubber: StrapType.RUBBER,
  Fabric: StrapType.FABRIC,
};

const MOVEMENT_MAP: Record<string, Movement> = {
  Automatic: Movement.AUTOMATIC,
  Manual: Movement.MANUAL,
  Quartz: Movement.QUARTZ,
};

const BG_TONE_MAP: Record<string, VisualTone> = {
  obsidian: VisualTone.OBSIDIAN,
  champagne: VisualTone.CHAMPAGNE,
  graphite: VisualTone.GRAPHITE,
};

// Best-sellers today (by rating * reviewCount, same ranking BestSellers.tsx
// already uses live) get "featured"; the two most recently added archetypes
// get "newArrival" — both are admin-curatable flags, not load-bearing for
// any current page logic.
const FEATURED_IDS = ["sovereign", "architect", "meridien", "vitesse"];
const NEW_ARRIVAL_IDS = ["oslo", "solstice"];
const BEST_SELLER_IDS = ["sovereign", "statesman", "regent"];

const DEFAULT_ADMIN_EMAIL = "admin@rago.local";
const DEFAULT_ADMIN_PASSWORD = "RagoAdmin123!";

async function main() {
  console.log(`Seeding ${BRANDS.length} brands...`);
  for (const brand of BRANDS) {
    await prisma.brand.upsert({
      where: { id: brand.id },
      create: brand,
      update: brand,
    });
  }

  console.log(`Seeding ${COLLECTIONS.length} collections...`);
  for (const collection of COLLECTIONS) {
    await prisma.collection.upsert({
      where: { id: collection.id },
      create: {
        id: collection.id,
        slug: collection.slug,
        name: collection.name,
        description: collection.description,
        accent: collection.accent,
      },
      update: {
        slug: collection.slug,
        name: collection.name,
        description: collection.description,
        accent: collection.accent,
      },
    });
  }

  console.log(`Seeding ${CATEGORIES.length} categories...`);
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { id: category.id },
      create: { id: category.id, slug: category.id, name: category.name },
      update: { slug: category.id, name: category.name },
    });
  }

  console.log(`Seeding ${PRODUCTS.length} products...`);
  for (const product of PRODUCTS) {
    await prisma.product.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        brandId: product.brandId,
        collections: { connect: product.collectionIds.map((id) => ({ id })) },
        categories: { connect: product.occasionTags.map((name) => ({ name })) },
        styleTags: product.styleTags.map((tag) => STYLE_TAG_MAP[tag]),
        metal: product.metal,
        caseMaterial: product.caseMaterial,
        caseSize: product.caseSize,
        dialColor: product.dialColor,
        strapType: STRAP_TYPE_MAP[product.strapType],
        strapColor: product.strapColor,
        movement: MOVEMENT_MAP[product.movement],
        waterResistance: product.waterResistance,
        personality: product.personality,
        priceAmount: product.pricing.amount,
        currency: product.pricing.currency,
        compareAtAmount: product.pricing.compareAt ?? null,
        sku: product.inventory.sku,
        stockQuantity: product.inventory.quantity,
        inStock: product.inventory.inStock,
        accentColor: product.visual.accentColor,
        bgTone: BG_TONE_MAP[product.visual.bgTone],
        description: product.description,
        craftsmanship: product.craftsmanship,
        materials: product.materials,
        perfectFor: product.perfectFor,
        rating: product.rating,
        reviewCount: product.reviewCount,
        featured: FEATURED_IDS.includes(product.id),
        newArrival: NEW_ARRIVAL_IDS.includes(product.id),
        bestSeller: BEST_SELLER_IDS.includes(product.id),
      },
      update: {
        name: product.name,
        priceAmount: product.pricing.amount,
        stockQuantity: product.inventory.quantity,
        inStock: product.inventory.inStock,
        rating: product.rating,
        reviewCount: product.reviewCount,
      },
    });
  }

  console.log("Linking related products (pairs well with)...");
  for (const product of PRODUCTS) {
    if (product.pairsWellWith.length === 0) continue;
    await prisma.product.update({
      where: { id: product.id },
      data: {
        relatedTo: { connect: product.pairsWellWith.map((id) => ({ id })) },
      },
    });
  }

  console.log("Seeding reviews...");
  await prisma.review.deleteMany({});
  for (const [productId, reviews] of Object.entries(REVIEWS_BY_PRODUCT)) {
    for (const review of reviews) {
      await prisma.review.create({
        data: {
          productId,
          author: review.author,
          rating: review.rating,
          title: review.title,
          body: review.body,
          verified: review.verified,
        },
      });
    }
  }

  console.log("Seeding default Super Admin...");
  const adminPasswordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: DEFAULT_ADMIN_EMAIL },
    create: {
      name: "RAGO Admin",
      email: DEFAULT_ADMIN_EMAIL,
      password: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
    },
    update: { role: UserRole.SUPER_ADMIN },
  });
  console.log(`  -> ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD} (dev only — change in production)`);

  console.log("Seeding store settings...");
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
