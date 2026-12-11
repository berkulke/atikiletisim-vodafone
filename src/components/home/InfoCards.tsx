import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, Zap, Sparkles } from "lucide-react";

const CARDS = [
  {
    icon: Zap,
    title: "5G & Fiber Hızında",
    description: "Türkiye'nin dört bir yanında kesintisiz mobil ve fiber ev interneti deneyimi.",
    href: "/urunler?category=HOME_INTERNET",
  },
  {
    icon: Truck,
    title: "Hızlı ve Ücretsiz Teslimat",
    description: "Online mağazadan alınan tüm telefon ve aksesuarlarda ücretsiz kurye teslimatı.",
    href: "/urunler?category=DEVICE",
  },
  {
    icon: Sparkles,
    title: "Her Zaman Güncel Fırsatlar",
    description: "En avantajlı tarifeler, akıllı cihazlar ve size özel kampanyalar tek çatı altında.",
    href: "/kampanyalar",
  },
  {
    icon: ShieldCheck,
    title: "Güvenli Sipariş Takibi",
    description: "Sipariş numaranızla cihaz ve tarife başvurularınızın durumunu anlık takip edin.",
    href: "/siparis-takip",
  },
];

export function InfoCards() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-16">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="group rounded-2xl bg-white p-6 vdf-card-shadow border border-neutral-200/70 transition-all duration-200 hover:-translate-y-1 hover:border-[#e60000]/25"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50/90 text-[#e60000] group-hover:bg-[#e60000] group-hover:text-white transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#0d0d0d]">{card.title}</h3>
              <p className="mt-1.5 text-sm text-[#596069] leading-relaxed">
                {card.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
