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
          <div className="space-y-6">
            {campaigns[0] && (
              <Link
                href={`/kampanyalar?highlight=${encodeURIComponent(campaigns[0].slug)}`}
                className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl bg-[#0d0d0d] text-white shadow-xl"
              >
                <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={campaigns[0].imageUrl}
                    alt={campaigns[0].title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="lg:col-span-6 flex flex-col justify-between p-7 sm:p-10">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-[#e60000] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      {campaigns[0].categoryName}
                    </span>
                    <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold leading-tight group-hover:text-red-400 transition-colors">
                      {campaigns[0].title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed line-clamp-3">
                      {campaigns[0].summary}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {campaigns[0].tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-neutral-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                      <span>Kampanyayı İncele</span>
                      <ArrowRight className="h-4 w-4 text-[#e60000] transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.slice(1, 7).map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
