import React from "react";
import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { CampaignCard, type CampaignDto } from "@/components/campaigns/CampaignCard";

export function FeaturedCampaigns({ campaigns }: { campaigns: CampaignDto[] }) {
  return (
    <section className="bg-white py-16 border-y border-neutral-200/80">
      <div className="mx-auto max-w-[1280px] px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0d0d0d]">
              Vodafone&apos;lulara Özel Güncel Kampanyalar
            </h2>
            <p className="mt-1.5 text-sm text-[#596069]">
              Size özel seçilmiş güncel mobil, fiber ev interneti ve marka iş birliği ayrıcalıkları.
            </p>
          </div>
          <Link
            href="/kampanyalar"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e60000] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#bd0000] transition-colors shrink-0 shadow-sm"
          >
            <span>Tüm Kampanyalar</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-[#f8f9fb] py-14 px-6 text-center">
            <Gift className="h-10 w-10 text-neutral-400 mb-3" />
            <p className="text-base font-bold text-[#0d0d0d]">
              Şu anda aktif kampanya bulunmuyor
            </p>
            <p className="mt-1 text-sm text-[#596069]">
              Yeni fırsatlar eklendiğinde burada listelenecektir.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.slice(0, 6).map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
