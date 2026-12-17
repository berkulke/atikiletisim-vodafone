import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeCampaign } from "@/lib/serializers";
import { getOrSetCache } from "@/lib/redis";
import { CampaignExplorer } from "@/components/campaigns/CampaignExplorer";

export const metadata: Metadata = {
  title: "Vodafone Kampanyaları & Fırsatlar | Atik İletişim",
  description:
    "Vodafone Red marka ayrıcalıkları, FreeZone gençlik fırsatları, faturalı ve faturasız mobil kampanyalar ile ev interneti avantajlarını keşfedin.",
  alternates: { canonical: "/kampanyalar" },
  openGraph: {
    title: "Vodafone Kampanyaları & Fırsatlar | Atik İletişim",
    description:
      "Vodafone Red, FreeZone, faturalı/faturasız mobil ve fiber ev interneti kampanyaları.",
    url: "/kampanyalar",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Atik İletişim" }],
  },
};

async function CampaignsContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string }>;
}) {
  await connection();
  const params = await searchParamsPromise;

  let campaigns: ReturnType<typeof serializeCampaign>[] = [];

  try {
    campaigns = await getOrSetCache("campaigns:all:v1", 120, async () => {
      const dbCampaigns = await prisma.campaign.findMany({
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { source: "desc" }, { updatedAt: "desc" }],
      });
      return dbCampaigns.map(serializeCampaign);
    });
  } catch {
    // Database fallback if not initialized
  }

  return (
    <CampaignExplorer
      initialCampaigns={campaigns}
      initialCategory={params.category || "all"}
    />
  );
}

export default function KampanyalarPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-12">
          <div className="h-40 rounded-2xl bg-neutral-200 animate-pulse mb-8" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-white animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <CampaignsContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
