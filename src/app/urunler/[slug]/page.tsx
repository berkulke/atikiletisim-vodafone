import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serializers";
import { getSiteSettings } from "@/lib/settings";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    prisma.product.findUnique({ where: { slug } }),
    getSiteSettings(),
  ]);
  if (!product || !product.isActive) {
    return { title: "Ürün Bulunamadı" };
  }
  const canonicalUrl = `${settings.siteUrl.replace(/\/$/, "")}/urunler/${product.slug}`;
  return {
    title: `${product.title} | ${settings.brandName}`,
    description: product.subtitle || product.description.slice(0, 155),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 155),
      url: canonicalUrl,
      images: [{ url: product.imageUrl }],
    },
  };
}

async function ProductDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await paramsPromise;

  const [product, settings] = await Promise.all([
    prisma.product.findUnique({ where: { slug } }),
    getSiteSettings(),
  ]);

  if (!product || !product.isActive) {
    notFound();
  }

  const baseUrl = settings.siteUrl.replace(/\/$/, "");
  const dto = serializeProduct(product);
  const isService = dto.category === "TARIFF" || dto.category === "HOME_INTERNET";
  const isRefurbished = /2\.?\s*el|yenilenmiş/i.test(dto.title);

  const mainEntity = isService
    ? {
        "@type": "Service",
        name: dto.title,
        description: dto.description,
        serviceType: dto.category === "TARIFF" ? "Mobil Tarife" : "Ev İnterneti",
        provider: {
          "@type": "Organization",
          name: settings.brandName,
          url: baseUrl,
        },
        areaServed: "TR",
        offers: {
          "@type": "Offer",
          url: `${baseUrl}/urunler/${dto.slug}`,
          priceCurrency: "TRY",
          price: dto.price,
        },
      }
    : {
        "@type": "Product",
        name: dto.title,
        description: dto.description,
        image: dto.imageUrl,
        sku: dto.slug,
        brand: { "@type": "Brand", name: dto.brand },
        offers: {
          "@type": "Offer",
          url: `${baseUrl}/urunler/${dto.slug}`,
          priceCurrency: "TRY",
          price: dto.price,
          priceValidUntil: "2027-12-31",
          itemCondition: isRefurbished
            ? "https://schema.org/RefurbishedCondition"
            : "https://schema.org/NewCondition",
          availability:
            dto.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          seller: {
            "@type": "Organization",
            name: settings.brandName,
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: 0,
              currency: "TRY",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "TR",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 1,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 3,
                unitCode: "DAY",
              },
            },
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "TR",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 14,
            returnMethod: "https://schema.org/ReturnByMail",
            returnFees: "https://schema.org/FreeReturn",
          },
        },
      };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      mainEntity,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${baseUrl}/` },
          { "@type": "ListItem", position: 2, name: "Ürünler & Tarifeler", item: `${baseUrl}/urunler` },
          { "@type": "ListItem", position: 3, name: dto.title, item: `${baseUrl}/urunler/${dto.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient product={dto} />
    </>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-12">
          <div className="h-96 rounded-2xl bg-white animate-pulse" />
        </div>
      }
    >
      <ProductDetailContent paramsPromise={params} />
    </Suspense>
  );
}
