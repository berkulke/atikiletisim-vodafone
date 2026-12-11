"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Router,
  ShieldCheck,
  Wifi,
  Zap,
} from "lucide-react";
import type { ProductDto } from "@/components/products/ProductCard";
import { HomeInternetCard } from "@/components/products/HomeInternetCard";

const FIBER_FAQS = [
  {
    q: "Vodafone Ev İnterneti başvurusu nasıl yapılır?",
    a: "Sayfadaki başvuru formundan adres ve iletişim bilgilerinizi göndererek veya aşağıdaki fiber tarifelerden birini seçerek hemen başvurabilirsiniz. Ekibimiz altyapınızı kontrol edip kurulum randevunuzu oluşturur.",
  },
  {
    q: "Kurulum ücreti ve modem dahil mi?",
    a: "Online ve şube başvurularında fiber modem ve uzman ekip kurulumu ücretsiz olarak sunulmaktadır.",
  },
  {
    q: "30 gün içinde iade garantisi nedir?",
    a: "Vodafone Ev İnterneti hizmetinizden memnun kalmazsanız ilk 30 gün içinde cayma bedeli ödemeden iade edebilirsiniz.",
  },
  {
    q: "Binamda fiber altyapı yoksa ne yapabilirim?",
    a: "Fiber altyapının ulaşmadığı adreslerde 5G RedBox ile prizden tak-çalıştır şeklinde yüksek hızlı ev interneti kullanabilirsiniz.",
  },
];

export function FiberApplicationView({ packages }: { packages: ProductDto[] }) {
  const [selectedProductId, setSelectedProductId] = useState(packages[0]?.id ?? "");
  const [installType, setInstallType] = useState<"FIBER" | "REDBOX">("FIBER");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [city, setCity] = useState("Gaziantep");
  const [district, setDistrict] = useState("Şahinbey");
  const [addressLine, setAddressLine] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) {
      setErrorMsg("Lütfen bir ev interneti paketi seçin.");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");

    try {
      const selectedPkg = packages.find((p) => p.id === selectedProductId);
      const modeLabel =
        installType === "FIBER" ? "Fiber Ev İnterneti" : "5G RedBox Ev İnterneti";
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
          notes: `Evde İnternet Fiber Başvurusu (${modeLabel}) — ${selectedPkg?.title ?? "Paket"}`,
          items: [
            {
              productId: selectedProductId,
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
    <div className="bg-[#f8f9fb] min-h-screen">
      {/* Hero + Inline Başvuru Formu */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0d] via-[#4a0000] to-[#e60000] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider">
                <Wifi className="h-3.5 w-3.5" />
                Vodafone Ev İnterneti
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
                Yenilenen Vodafone Ev İnterneti ile Evleri Yeniliyoruz!
              </h1>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                1000 Mbps&apos;e varan fiber hızlar, ücretsiz modem &amp; kurulum ve 30 gün iade garantisiyle ev internetine hemen başvurun.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <Zap className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>1000 Mbps Fiber Hız</span>
                </div>
                <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span>30 Gün İade Garantisi</span>
                </div>
              </div>
            </div>

            {/* Başvuru Form Kartı */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-white text-[#1f2328] p-6 sm:p-8 shadow-2xl">
                {orderNumber ? (
                  <div className="py-8 text-center space-y-4">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#009900]" />
                    <h2 className="text-2xl font-extrabold text-[#0d0d0d]">
                      Başvurunuz Alındı!
                    </h2>
                    <p className="text-sm text-[#596069]">
                      Altyapı kontrolü ve kurulum randevusu için müşteri temsilcimiz sizinle iletişime geçecektir.
                    </p>
                    <div className="inline-block rounded-2xl bg-[#f8f9fb] border border-neutral-200 px-6 py-3">
                      <span className="text-xs text-[#596069] block">Başvuru Takip Kodu</span>
                      <span className="text-lg font-extrabold text-[#e60000]">{orderNumber}</span>
                    </div>
                    <div className="pt-2">
                      <Link
                        href={`/siparis-takip?orderNumber=${encodeURIComponent(orderNumber)}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#e60000] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#bd0000]"
                      >
                        <span>Başvuruyu Takip Et</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0d0d0d]">
                        Hemen Fiber Başvurusu Yap
                      </h2>
                      <p className="text-xs text-[#596069] mt-0.5">
                        Adres bilgilerinizi girin, bölgenizdeki en yüksek fiber hızı hemen tanımlayalım.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setInstallType("FIBER")}
                        className={`flex items-center gap-2 rounded-2xl border-2 p-3 text-left transition-colors ${
                          installType === "FIBER"
                            ? "border-[#e60000] bg-red-50/50"
                            : "border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        <Wifi className="h-4 w-4 text-[#e60000] shrink-0" />
                        <span className="text-xs font-bold text-[#0d0d0d]">Fiber Ev İnterneti</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInstallType("REDBOX")}
                        className={`flex items-center gap-2 rounded-2xl border-2 p-3 text-left transition-colors ${
                          installType === "REDBOX"
                            ? "border-[#e60000] bg-red-50/50"
                            : "border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        <Router className="h-4 w-4 text-[#e60000] shrink-0" />
                        <span className="text-xs font-bold text-[#0d0d0d]">5G RedBox (Tak-Çalıştır)</span>
                      </button>
                    </div>

                    {packages.length > 0 && (
                      <div>
                        <label className="block text-xs font-semibold text-[#1f2328] mb-1">
                          Paket Seçimi
                        </label>
                        <select
                          value={selectedProductId}
                          onChange={(e) => setSelectedProductId(e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                        >
                          {packages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.title} — ₺{Math.round(pkg.price)}/ay
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {errorMsg && (
                      <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-xs font-semibold text-[#e60000]">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ad Soyad"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                      />
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Telefon (05XX XXX XX XX)"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="E-posta"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                      />
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="İl"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                      />
                      <input
                        type="text"
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="İlçe"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                      />
                    </div>

                    <textarea
                      required
                      rows={2}
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="Açık kurulum adresiniz (Mahalle, Sokak, Bina No, Daire)"
                      className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#e60000]"
                    />

                    <button
                      type="submit"
                      disabled={submitting || packages.length === 0}
                      className="w-full rounded-full bg-[#e60000] py-3 text-sm font-bold text-white hover:bg-[#bd0000] transition-colors disabled:opacity-60 shadow-lg shadow-red-600/20"
                    >
                      {submitting ? "Başvuru Gönderiliyor..." : "Başvurumu Tamamla"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fiber Ev İnterneti Tarifeleri */}
      <section className="mx-auto max-w-[1280px] px-4 py-16">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0d0d0d]">
            Fiber Ev İnterneti Tarifeleri
          </h2>
          <p className="mt-1.5 text-sm text-[#596069]">
            Evinizdeki tüm cihazlar için yüksek hızlı, limitsiz fiber internet paketleri.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <HomeInternetCard key={pkg.id} product={pkg} />
          ))}
        </div>
      </section>

      {/* 5G RedBox Banner */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16">
        <div className="rounded-3xl bg-[#0d0d0d] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#007c92] px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Router className="h-3.5 w-3.5" />
              Kurulumsuz Ev İnterneti
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              5G RedBox ile Fiber Hızında Ev İnterneti
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
              Altyapı beklemeden, kablo çekmeden prizin olduğu her yerde tak-çalıştır internet deneyimi. Başvuru formundan 5G RedBox seçeneğini işaretleyerek hemen sahip olabilirsiniz.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setInstallType("REDBOX");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#0d0d0d] hover:bg-neutral-200 transition-colors"
            >
              <span>5G RedBox&apos;a Başvur</span>
              <ArrowRight className="h-4 w-4 text-[#e60000]" />
            </a>
          </div>
        </div>
      </section>

      {/* 3 Adım: Vodafone Ev İnternetli Olmak Çok Kolay */}
      <section className="bg-white border-y border-neutral-200/80 py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0d0d0d] mb-8">
            Vodafone Ev İnternetli Olmak Çok Kolay
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-[#f8f9fb] p-6 border border-neutral-200/70 space-y-2">
              <Wifi className="h-7 w-7 text-[#e60000]" />
              <h3 className="text-base font-bold text-[#0d0d0d]">1. Paketini Seç &amp; Başvur</h3>
              <p className="text-sm text-[#596069]">
                Size uygun fiber veya 5G RedBox paketini seçip adres bilgilerinizi iletin.
              </p>
            </div>
            <div className="rounded-2xl bg-[#f8f9fb] p-6 border border-neutral-200/70 space-y-2">
              <CalendarCheck className="h-7 w-7 text-[#e60000]" />
              <h3 className="text-base font-bold text-[#0d0d0d]">2. Randevu &amp; Ücretsiz Kurulum</h3>
              <p className="text-sm text-[#596069]">
                Uzman teknik ekibimiz uygun olduğunuz gün adresinize gelerek modem kurulumunu tamamlar.
              </p>
            </div>
            <div className="rounded-2xl bg-[#f8f9fb] p-6 border border-neutral-200/70 space-y-2">
              <Zap className="h-7 w-7 text-[#e60000]" />
              <h3 className="text-base font-bold text-[#0d0d0d]">3. Yüksek Hızın Keyfini Çıkar</h3>
              <p className="text-sm text-[#596069]">
                30 gün iade garantisi ve kesintisiz fiber hızıyla internete bağlanın.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SSS */}
      <section className="mx-auto max-w-[960px] px-4 py-16">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0d0d0d] mb-6">
          Sorularınızın cevapları burada.
        </h2>
        <div className="space-y-3">
          {FIBER_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-neutral-200/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#0d0d0d]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#596069] transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#596069] leading-relaxed border-t border-neutral-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
