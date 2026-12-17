import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getOrSetCache } from "@/lib/redis";
import { getSiteSettings } from "@/lib/settings";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  const baseUrl = settings.siteUrl.replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/` },
    { url: `${baseUrl}/kampanyalar` },
    { url: `${baseUrl}/urunler` },
    { url: `${baseUrl}/evde-internet-fiber-basvuru` },
    { url: `${baseUrl}/subelerimiz` },
    { url: `${baseUrl}/blog` },
    { url: `${baseUrl}/kurumsal/hakkimizda` },
    { url: `${baseUrl}/kurumsal/misyon-vizyon` },
    { url: `${baseUrl}/kurumsal/sss` },
    { url: `${baseUrl}/iletisim` },
  ];

  try {
    const dynamicEntries = await getOrSetCache("sitemap:entries:v1", 300, async () => {
      const [products, pages, posts] = await Promise.all([
        prisma.product.findMany({
          where: { isActive: true },
          select: { slug: true, updatedAt: true },
        }),
        prisma.customPage.findMany({
          where: { isPublished: true },
          select: { slug: true, updatedAt: true },
        }),
        prisma.blogPost.findMany({
          where: { isPublished: true },
          select: { slug: true, updatedAt: true },
        }),
      ]);

      return [
        ...products.map((p) => ({
          url: `${baseUrl}/urunler/${p.slug}`,
          lastModified: p.updatedAt,
        })),
        ...pages.map((pg) => ({
          url: `${baseUrl}/sayfa/${pg.slug}`,
          lastModified: pg.updatedAt,
        })),
        ...posts.map((post) => ({
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: post.updatedAt,
        })),
      ];
    });

    return [...staticRoutes, ...dynamicEntries];
  } catch {
    return staticRoutes;
  }
}
