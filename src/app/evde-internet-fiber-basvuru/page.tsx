import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { getOrSetCache } from "@/lib/redis";
import { FiberApplicationView } from "@/components/home-internet/FiberApplicationView";

export const metadata: Metadata = {
  title: "Vodafone Ev İnterneti Başvurusu | Fiber İnternet & 5G RedBox",
  description:
    "1000 Mbps'e varan Vodafone Fiber Ev İnterneti ve 5G RedBox paketlerini inceleyin, adresiniz için hemen ücretsiz kurulum başvurusu yapın.",
  alternates: { canonical: "/evde-internet-fiber-basvuru" },
  openGraph: {
    title: "Vodafone Ev İnterneti Başvurusu | Fiber İnternet & 5G RedBox",
    description:
      "1000 Mbps'e varan fiber hızlar, ücretsiz modem & kurulum ve 30 gün iade garantisi.",
    url: "/evde-internet-fiber-basvuru",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Atik İletişim" }],
  },
};

async function FiberApplicationContent() {
  await connection();

  let packages: ReturnType<typeof serializeProduct>[] = [];
  try {
    packages = await getOrSetCache("home_internet:packages:v1", 120, async () => {
      const dbProducts = await prisma.product.findMany({
        where: { isActive: true, category: "HOME_INTERNET" },
        orderBy: [{ isFeatured: "desc" }, { price: "asc" }],
      });
      return dbProducts.map(serializeProduct);
    });
  } catch {
    // Database may not be available during build
  }

  return <FiberApplicationView packages={packages} />;
}

export default function EvdeInternetFiberBasvuruPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-14 space-y-6">
          <div className="h-64 rounded-3xl bg-neutral-200 animate-pulse" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-white animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <FiberApplicationContent />
    </Suspense>
  );
}
