import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { getOrSetCache } from "@/lib/redis";
import { ProductCatalog } from "@/components/products/ProductCatalog";

export const metadata: Metadata = {
  title: "Telefonlar, Faturalı Tarifeler ve Ev İnterneti | Atik İletişim",
  description:
    "Faturaya ek 12 ay taksitli akıllı telefonlar, bol GB'lı Vodafone Red & FreeZone tarifeleri ve fiber ev interneti paketleri.",
  alternates: { canonical: "/urunler" },
  openGraph: {
    title: "Telefonlar, Faturalı Tarifeler ve Ev İnterneti | Atik İletişim",
    description:
      "Faturaya ek akıllı telefonlar, mobil tarifeler ve fiber ev interneti paketleri.",
    url: "/urunler",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Atik İletişim" }],
  },
};

async function ProductsContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string; q?: string }>;
}) {
  await connection();
  const params = await searchParamsPromise;

  let products: ReturnType<typeof serializeProduct>[] = [];
  try {
    products = await getOrSetCache("products:all:v1", 120, async () => {
      const dbProducts = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      });
      return dbProducts.map(serializeProduct);
    });
  } catch {
    // Database fallback
  }

  return (
    <ProductCatalog
      initialProducts={products}
      initialCategory={params.category || "ALL"}
      initialQuery={params.q || ""}
    />
  );
}

export default function UrunlerPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-12">
          <div className="h-10 w-64 rounded-lg bg-neutral-200 animate-pulse mb-6" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-white animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
