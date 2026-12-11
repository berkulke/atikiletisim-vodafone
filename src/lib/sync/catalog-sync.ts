import { prisma } from "@/lib/prisma";
import { invalidateCacheKeys } from "@/lib/redis";
import { fetchAllVodafoneCatalog } from "./vodafone-catalog-scraper";

export interface CatalogSyncSummary {
  fetchedCount: number;
  createdCount: number;
  updatedCount: number;
  errors: string[];
}

export async function syncVodafoneCatalog(): Promise<CatalogSyncSummary> {
  const { products, errors } = await fetchAllVodafoneCatalog();

  let createdCount = 0;
  let updatedCount = 0;
  const now = new Date();

  for (const item of products) {
    const existing = await prisma.product.findFirst({
      where: {
        OR: [{ externalId: item.externalId }, { slug: item.slug }],
      },
      select: { id: true, source: true },
    });

    if (existing) {
      if (existing.source === "ADMIN_MANUAL") {
        continue;
      }
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          externalId: item.externalId,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: item.category,
          brand: item.brand,
          price: item.price,
          installmentPrice: item.installmentPrice,
          installmentMonths: item.installmentMonths,
          specs: item.specs,
          imageUrl: item.imageUrl,
          targetUrl: item.targetUrl,
          isFeatured: item.isFeatured,
          isActive: true,
          lastSyncedAt: now,
        },
      });
      updatedCount += 1;
    } else {
      await prisma.product.create({
        data: {
          externalId: item.externalId,
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: item.category,
          brand: item.brand,
          price: item.price,
          installmentPrice: item.installmentPrice,
          installmentMonths: item.installmentMonths,
          specs: item.specs,
          imageUrl: item.imageUrl,
          targetUrl: item.targetUrl,
          stock: 100,
          source: "VODAFONE_SYNC",
          isFeatured: item.isFeatured,
          isActive: true,
          lastSyncedAt: now,
        },
      });
      createdCount += 1;
    }
  }

  await invalidateCacheKeys(["home:products:v1", "products:all:v1", "home_internet:packages:v1"]);

  return {
    fetchedCount: products.length,
    createdCount,
    updatedCount,
    errors,
  };
}
