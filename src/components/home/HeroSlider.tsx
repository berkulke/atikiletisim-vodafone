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
    <section className="relative overflow-hidden bg-white border-b border-neutral-200/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(230,0,0,0.08),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(0,124,146,0.06),_transparent_55%)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase text-[#e60000]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{slide.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-tight text-[#0d0d0d] text-balance">
              {slide.title}
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-[#596069] leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={slide.ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#e60000] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 hover:bg-[#bd0000] transition-all hover:-translate-y-0.5"
              >
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={slide.secondaryHref}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#0d0d0d] hover:border-[#0d0d0d] transition-colors"
              >
                <span>{slide.secondaryLabel}</span>
              </Link>
            </div>

            {/* Slide Indicators */}
            <div className="flex items-center gap-4 pt-3">
              <div className="flex items-center gap-2">
                {SLIDES.map((s, index) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Slayt ${index + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === active ? "w-9 bg-[#e60000]" : "w-2 bg-neutral-300 hover:bg-neutral-400"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                  aria-label="Önceki slayt"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#0d0d0d] hover:border-[#0d0d0d] transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
                  aria-label="Sonraki slayt"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#0d0d0d] hover:border-[#0d0d0d] transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Visual Bento Spotlight */}
          <div className="lg:col-span-5">
            <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${slide.accent} p-7 sm:p-8 text-white shadow-2xl`}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/15 blur-2xl"
              />
              <p className="text-xs font-bold uppercase tracking-widest text-white/75">
                Atik İletişim Ayrıcalıkları
              </p>
              <h2 className="mt-2 text-2xl font-extrabold leading-snug">
                Vodafone Yetkili Satış &amp; İletişim Merkezi
              </h2>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <span className="text-white/85">Faturaya Ek Ödeme</span>
                  <span className="font-bold text-white">12 Aya Varan Taksit</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <span className="text-white/85">Hızlı Teslimat</span>
                  <span className="font-bold text-white">Ücretsiz Kurye</span>
                </div>
                <Link
                  href="/subelerimiz"
                  className="flex items-center justify-between rounded-2xl bg-white text-[#0d0d0d] px-4 py-3 font-bold hover:bg-neutral-100 transition-colors"
                >
                  <span>Gaziantep 10 Şubemiz</span>
                  <ArrowRight className="h-4 w-4 text-[#e60000]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
