import "server-only";
import { prisma } from "@/lib/db";

export async function getStoreSettings() {
  const settings = await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });
  return {
    storeName: settings.storeName,
    storeEmail: settings.storeEmail,
    storePhone: settings.storePhone ?? "",
    storeAddress: settings.storeAddress ?? "",
    currency: settings.currency,
    flatShippingRate: settings.flatShippingRate,
    freeShippingOver: settings.freeShippingOver,
    taxRatePercent: settings.taxRatePercent,
    supportEmail: settings.supportEmail,
    aiRecommendations: settings.aiRecommendations,
  };
}

export async function listStaffUsers() {
  return prisma.user.findMany({
    where: { role: { not: "CUSTOMER" } },
    orderBy: { createdAt: "asc" },
  });
}
