"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PhoneForwarded, PlusCircle, Sparkles, X } from "lucide-react";
import type { ProductDto } from "./ProductCard";

function extractGbLabel(product: ProductDto): string {
  const specInternet = product.specs["İnternet"];
  if (specInternet) return String(specInternet);
  const match = product.title.match(/(\d+\s*GB)/i);
  if (match) return match[1].toUpperCase().replace(/\s+/g, "");
  return "Bol GB";
}

function extractSubBenefit(product: ProductDto): string {
  const dk = product.specs["Konuşma"];
  const sms = product.specs["SMS"];
  if (dk && sms) return `${String(dk)} + ${String(sms)}`;
  if (dk) return String(dk);
  return "Her Yöne Konuşma & SMS";
}

export function TariffCard({ product }: { product: ProductDto }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<"general" | "benefits">("general");
  const [applyOpen, setApplyOpen] = useState(false);

  const [actionType, setActionType] = useState<"NUMARA_TASIMA" | "YENI_HAT">("NUMARA_TASIMA");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [city, setCity] = useState("Gaziantep");
  const [district, setDistrict] = useState("Şahinbey");
  const [addressLine, setAddressLine] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const gbLabel = extractGbLabel(product);
  const subBenefit = extractSubBenefit(product);
  const priceDisplay = Math.round(product.price).toLocaleString("tr-TR");

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const actionLabel =
        actionType === "NUMARA_TASIMA" ? "Numara Taşıma" : "Yeni Hat Alımı";
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          city: city.trim(),
          district: district.trim(),
          addressLine: addressLine.trim(),
          paymentMethod: "ADD_TO_BILL",
          notes: `Tarife Başvurusu (${actionLabel}) — ${product.title}`,
          items: [
            {
              productId: product.id,
              quantity: 1,
              purchaseMode: "CASH",
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Başvuru sırasında bir hata oluştu");
      } else {
        setOrderNumber(data.orderNumber);
      }
    } catch {
      setErrorMsg("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="group flex h-full flex-col justify-between rounded-2xl bg-white p-5 vdf-card-shadow border border-neutral-200/80 transition-all duration-200 hover:-translate-y-1 hover:border-[#e60000]/30">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-[#e60000]">
              {product.brand}
            </span>
            {product.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0d0d0d] px-2.5 py-1 text-[10px] font-bold text-white">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Popüler
              </span>
            )}
          </div>

          <h3 className="text-sm font-bold text-[#1f2328] min-h-[2.5rem] line-clamp-2">
            {product.title}
          </h3>

          <div className="mt-4">
            <div className="text-3xl font-extrabold tracking-tight text-[#0d0d0d]">
              {gbLabel}
            </div>
            <p className="mt-1 text-xs font-semibold text-[#596069] uppercase tracking-wide">
              {subBenefit}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-neutral-100 pt-4">
          <p className="text-[11px] font-medium text-[#596069]">12 fatura dönemi</p>
          <div className="mt-0.5 flex items-baseline gap-0.5">
            <span className="text-sm font-bold text-[#0d0d0d]">₺</span>
            <span className="text-2xl font-extrabold text-[#0d0d0d]">{priceDisplay}</span>
            <span className="text-xs font-semibold text-[#596069]">/ay</span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="text-xs font-bold text-[#1f2328] underline underline-offset-4 hover:text-[#e60000] transition-colors"
            >
              Detayları gör
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderNumber(null);
                setErrorMsg("");
                setApplyOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e60000] px-4 py-2 text-xs font-bold text-white hover:bg-[#bd0000] transition-colors shadow-sm"
            >
              <span>Tarifeyi seç</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tarife Detay Modal (Vodafone card-modal stili) */}
      {detailsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setDetailsOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
              <h2 className="text-base font-extrabold text-[#0d0d0d]">Tarife detay</h2>
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                aria-label="Kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex border-b border-neutral-200 px-6">
              <button
                type="button"
                onClick={() => setDetailTab("general")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
                  detailTab === "general"
                    ? "border-[#e60000] text-[#e60000]"
                    : "border-transparent text-[#596069] hover:text-[#0d0d0d]"
                }`}
              >
                Genel
              </button>
              <button
                type="button"
                onClick={() => setDetailTab("benefits")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
                  detailTab === "benefits"
                    ? "border-[#e60000] text-[#e60000]"
                    : "border-transparent text-[#596069] hover:text-[#0d0d0d]"
                }`}
              >
                Tarife Özellikleri
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-6 space-y-4">
              {detailTab === "general" ? (
                <>
                  <div className="rounded-2xl bg-[#f8f9fb] p-4">
                    <span className="text-2xl font-extrabold text-[#0d0d0d]">{gbLabel}</span>
                    <span className="ml-2 text-sm font-semibold text-[#596069]">
                      + {subBenefit}
                    </span>
                  </div>
                  <p className="text-sm text-[#1f2328] leading-relaxed">
                    {product.description}
                  </p>
                  <ul className="space-y-2 text-xs text-[#596069] list-disc pl-5">
                    <li>12 fatura dönemi boyunca sabit fiyat güvencesi.</li>
                    <li>Numara taşıma veya yeni hat alımında ücretsiz SIM kart teslimatı.</li>
                    <li>Gaziantep Atik İletişim şubelerinden hızlı hat aktivasyon desteği.</li>
                  </ul>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-neutral-200 bg-[#f8f9fb] p-3 text-xs"
                    >
                      <span className="block text-[#596069]">{key}</span>
                      <span className="mt-0.5 block font-bold text-[#0d0d0d]">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-neutral-200 bg-[#f8f9fb] px-6 py-4">
              <div>
                <p className="text-xs font-bold text-[#0d0d0d] line-clamp-1">{product.title}</p>
                <p className="text-lg font-extrabold text-[#e60000]">
                  ₺{priceDisplay}
                  <span className="text-xs font-medium text-[#596069]"> / ay</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailsOpen(false);
                  setOrderNumber(null);
                  setApplyOpen(true);
                }}
                className="rounded-full bg-[#e60000] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#bd0000] transition-colors shrink-0"
              >
                Tarifeyi seç
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hat İşlemleri & Tarife Seçim Modalı */}
      {applyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setApplyOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0d0d0d]">Hat İşlemleri</h2>
                <p className="text-xs text-[#596069]">
                  {product.title} • ₺{priceDisplay}/ay
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                aria-label="Kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderNumber ? (
              <div className="p-8 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#009900]" />
                <h3 className="text-xl font-extrabold text-[#0d0d0d]">
                  Tarife Başvurunuz Alındı
                </h3>
                <p className="text-sm text-[#596069]">
                  Başvuru numaranız ile işleminizi anlık takip edebilirsiniz.
                </p>
                <div className="inline-block rounded-2xl bg-[#f8f9fb] border border-neutral-200 px-6 py-3">
                  <span className="text-xs text-[#596069] block">Başvuru Numarası</span>
                  <span className="text-lg font-extrabold text-[#e60000]">{orderNumber}</span>
                </div>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <Link
                    href={`/siparis-takip?orderNumber=${encodeURIComponent(orderNumber)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e60000] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#bd0000]"
                  >
                    <span>Başvuru Takip</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setApplyOpen(false)}
                    className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#1f2328]"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div>
                  <label className="block text-xs font-bold text-[#1f2328] mb-2">
                    İşlem Türünü Seçin
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setActionType("NUMARA_TASIMA")}
                      className={`flex items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition-colors ${
                        actionType === "NUMARA_TASIMA"
                          ? "border-[#e60000] bg-red-50/50"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <PhoneForwarded className="h-5 w-5 text-[#e60000] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#0d0d0d]">Numara Taşıma</p>
                        <p className="text-[11px] text-[#596069]">Numaramı Vodafone&apos;a taşı</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionType("YENI_HAT")}
                      className={`flex items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition-colors ${
                        actionType === "YENI_HAT"
                          ? "border-[#e60000] bg-red-50/50"
                          : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <PlusCircle className="h-5 w-5 text-[#e60000] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#0d0d0d]">Yeni Hat Al</p>
                        <p className="text-[11px] text-[#596069]">Yeni Vodafone numarası al</p>
                      </div>
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-[#e60000]">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                      Ad Soyad
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Adınız Soyadınız"
                      className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                      Telefon Numarası
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                    E-posta
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="ornek@mail.com"
                    className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                      İl
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                      İlçe
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                    SIM Kart Teslimat Adresi (veya Şube Tercihi)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Açık adresiniz veya teslim almak istediğiniz Atik İletişim şubesi"
                    className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none focus:border-[#e60000]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyOpen(false)}
                    className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#1f2328]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-[#e60000] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#bd0000] disabled:opacity-60"
                  >
                    {submitting ? "Gönderiliyor..." : "Başvuruyu Tamamla"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
