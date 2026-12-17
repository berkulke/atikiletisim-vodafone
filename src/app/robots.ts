import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const baseUrl = settings.siteUrl.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/kampanyalar",
          "/urunler",
          "/evde-internet-fiber-basvuru",
          "/subelerimiz",
          "/blog",
          "/kurumsal/",
          "/iletisim",
          "/sayfa/",
        ],
        disallow: ["/admin", "/api/", "/sepet", "/siparis-takip"],
      },
      {
        userAgent: ["GPTBot", "Google-Extended", "PerplexityBot", "ClaudeBot"],
        allow: [
          "/",
          "/kampanyalar",
          "/urunler",
          "/evde-internet-fiber-basvuru",
          "/subelerimiz",
          "/blog",
          "/iletisim",
          "/llms.txt",
        ],
        disallow: ["/admin", "/api/", "/sepet", "/siparis-takip"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
