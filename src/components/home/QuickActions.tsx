import React from "react";
import Link from "next/link";
import {
  Smartphone,
  Wifi,
  Gift,
  Signal,
  PackageSearch,
  Headphones,
} from "lucide-react";

const QUICK_ACTIONS = [
  {
    label: "Tarifeler",
    sub: "Red & FreeZone",
    href: "/urunler?category=TARIFF",
    icon: Signal,
  },
  {
    label: "Telefonlar",
    sub: "Faturaya Ek 12 Ay",
    href: "/urunler?category=DEVICE",
    icon: Smartphone,
  },
  {
    label: "Ev İnterneti",
    sub: "1000 Mbps Fiber",
    href: "/urunler?category=HOME_INTERNET",
    icon: Wifi,
  },
  {
    label: "Kampanyalar",
    sub: "Güncel Fırsatlar",
    href: "/kampanyalar",
    icon: Gift,
  },
  {
    label: "Aksesuarlar",
    sub: "Akıllı Saat & Kulaklık",
    href: "/urunler?category=ACCESSORY",
    icon: Headphones,
  },
  {
    label: "Sipariş Takip",
    sub: "Anlık Durum Sorgula",
    href: "/siparis-takip",
    icon: PackageSearch,
  },
];

export function QuickActions() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-8 pb-2">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 rounded-3xl bg-white p-3 border border-neutral-200/80 shadow-sm">
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-[#f8f9fb]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#e60000] group-hover:bg-[#e60000] group-hover:text-white transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0d0d0d] group-hover:text-[#e60000] transition-colors truncate">
                  {item.label}
                </p>
                <p className="text-[11px] text-[#596069] truncate">{item.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
