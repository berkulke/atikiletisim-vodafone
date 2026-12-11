"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";

const SLIDES = [
  {
    id: "red-tarifeler",
    badge: "VODAFONE RED AYRICALIKLARI",
    title: "Sınırsız Sosyal Medya ve Bol GB’lı Red Tarifeleri",
    subtitle:
      "Numaranızı taşıyın veya yeni hat alın; ilk 3 ay ekstra indirim ve marka ayrıcalıklarından hemen yararlanın.",
    ctaLabel: "Tarifeleri İncele",
    ctaHref: "/urunler?category=TARIFF",
    secondaryLabel: "Kampanyaları Gör",
    secondaryHref: "/kampanyalar?category=red-marka-ayricaliklari",
    accent: "from-[#0d0d0d] via-[#4a0000] to-[#e60000]",
  },
  {
    id: "cihaz-firsati",
    badge: "FATURAYA EK 12 AY TAKSİT",
    title: "En Yeni Akıllı Telefonlar Vodafone Güvencesiyle",
    subtitle:
      "iPhone 16 Pro, Samsung Galaxy S25 ve Xiaomi amiral gemisi modellerini peşin veya faturaya ek ödeme ile hemen satın alın.",
    ctaLabel: "Cihazları Keşfet",
    ctaHref: "/urunler?category=DEVICE",
    secondaryLabel: "Sepete Git",
    secondaryHref: "/sepet",
    accent: "from-[#1a0505] via-[#7a0000] to-[#bd0000]",
  },
  {
    id: "fiber-internet",
    badge: "1000 MBPS’E VARAN FİBER HIZ",
    title: "Vodafone Ev İnterneti ile 30 Gün İade Garantisi",
    subtitle:
      "Mobil faturalı müşterilere özel ek indirim ve ücretsiz kurulum avantajıyla fiber dünyasına adım atın.",
    ctaLabel: "Ev İnterneti Paketleri",
    ctaHref: "/urunler?category=HOME_INTERNET",
    secondaryLabel: "Ev İnterneti Kampanyaları",
    secondaryHref: "/kampanyalar?category=ev-interneti-kampanyalari",
    accent: "from-[#0d0d0d] via-[#003b46] to-[#007c92]",
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[active];

  return (
    <section className={`relative overflow-hidden bg-gradient-to-br ${slide.accent} text-white transition-colors duration-500`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-black/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>{slide.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[3.25rem] font-extrabold leading-[1.12] tracking-tight text-balance">
              {slide.title}
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-white/90 leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={slide.ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#e60000] shadow-lg shadow-black/20 hover:bg-neutral-100 transition-all hover:-translate-y-0.5"
              >
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={slide.secondaryHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                <span>{slide.secondaryLabel}</span>
              </Link>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4">
            <div className="rounded-3xl border border-white/15 bg-black/25 p-6 backdrop-blur-md space-y-4 shadow-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-white/75">
                Atik İletişim Avantajları
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-white/85">Faturaya Ek Ödeme</span>
                  <span className="font-bold text-white">12 Aya Varan Taksit</span>
                </li>
                <li className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-white/85">Teslimat</span>
                  <span className="font-bold text-white">Ücretsiz Kurye</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-white/85">Mağaza Ağı</span>
                  <span className="font-bold text-white">Gaziantep 10 Şube</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {SLIDES.map((s, index) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Slayt ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === active ? "w-9 bg-white" : "w-2 bg-white/40 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              aria-label="Önceki slayt"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm hover:bg-black/45 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
              aria-label="Sonraki slayt"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm hover:bg-black/45 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
