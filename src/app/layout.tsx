import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Footer } from "@/components/layout/Footer";
import {
  DEFAULT_SITE_SETTINGS,
  getPublishedNavPages,
  getSiteSettings,
} from "@/lib/settings";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = settings.siteUrl.replace(/\/$/, "");
  return {
    metadataBase: new URL(baseUrl),
    title: settings.seoTitle,
    description: settings.seoDescription,
    keywords: settings.seoKeywords.split(",").map((k) => k.trim()),
    alternates: {
      canonical: baseUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
    },
    ...(settings.faviconUrl
      ? {
          icons: {
            icon: settings.faviconUrl,
            shortcut: settings.faviconUrl,
            apple: settings.faviconUrl,
          },
        }
      : {
          icons: {
            icon: [
              { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
              { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
              { url: "/favicon.svg?v=2", type: "image/svg+xml" },
              { url: "/favicon.ico?v=2" },
            ],
            shortcut: "/favicon.ico?v=2",
            apple: "/apple-touch-icon.png?v=2",
          },
        }),
    manifest: "/site.webmanifest",
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: settings.siteUrl,
      siteName: settings.brandName,
      locale: "tr_TR",
      type: "website",
      images: [
        {
          url: settings.ogImageUrl || `${baseUrl}/icon-512.png`,
          width: 512,
          height: 512,
          alt: settings.brandName,
        },
      ],
    },
    other: {
      "geo.region": settings.geoRegion,
      "geo.placename": `${settings.district}, ${settings.city}`,
      "geo.position": `${settings.geoLatitude};${settings.geoLongitude}`,
      ICBM: `${settings.geoLatitude}, ${settings.geoLongitude}`,
    },
  };
}

async function ShellLayout({ children }: { children: React.ReactNode }) {
  const [settings, customPages] = await Promise.all([
    getSiteSettings(),
    getPublishedNavPages(),
  ]);

  const baseUrl = settings.siteUrl.replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: settings.brandName,
        url: baseUrl,
        logo: `${baseUrl}/atik-iletisim-logo-koyu.svg`,
        sameAs: settings.instagramUrl ? [settings.instagramUrl] : [],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: settings.phone,
          contactType: "customer service",
          areaServed: "TR",
          availableLanguage: "Turkish",
        },
      },
      {
        "@type": "LocalBusiness",
        "@id": `${baseUrl}/#localbusiness`,
        name: settings.brandName,
        description: settings.seoDescription,
        url: baseUrl,
        image: `${baseUrl}/icon-512.png`,
        telephone: settings.phone,
        email: settings.email,
        priceRange: "₺₺",
        sameAs: settings.instagramUrl ? [settings.instagramUrl] : [],
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.address,
          addressLocality: settings.district,
          addressRegion: settings.city,
          addressCountry: "TR",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: settings.geoLatitude,
          longitude: settings.geoLongitude,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "09:00",
            closes: "20:00",
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.brandName,
        inLanguage: "tr-TR",
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/urunler?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <CartProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StorefrontShell settings={settings} customPages={customPages}>
        {children}
      </StorefrontShell>
    </CartProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f4f4f4] text-[#333333]">
        <Suspense
          fallback={
            <CartProvider>
              <div className="h-[104px] bg-white border-b border-neutral-200" />
              <main className="flex-1">{children}</main>
              <Footer settings={DEFAULT_SITE_SETTINGS} />
            </CartProvider>
          }
        >
          <ShellLayout>{children}</ShellLayout>
        </Suspense>
      </body>
    </html>
  );
}
