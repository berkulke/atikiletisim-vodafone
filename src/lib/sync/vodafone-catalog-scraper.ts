import * as cheerio from "cheerio";
import { ProductCategory } from "@prisma/client";
import { slugifyTr } from "@/lib/slug";

export interface ScrapedProduct {
  externalId: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: ProductCategory;
  brand: string;
  price: number;
  installmentPrice: number | null;
  installmentMonths: number | null;
  specs: Record<string, string>;
  imageUrl: string;
  targetUrl: string;
  isFeatured: boolean;
}

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const DEFAULT_TARIFF_IMAGE =
  "https://cms.vodafone.com.tr/static/c2d/img/content/25-11/30/online-ozel.png";
const DEFAULT_FIBER_IMAGE =
  "https://cms.vodafone.com.tr/static/img/neo/featured-campaigns/26-11/03/migros_1012x674-1793684853.png";

function parseTurkishNumber(raw: string): number | null {
  const cleaned = raw.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function normalizeUrl(href: string): string {
  const cleaned = href.replace(/\s+/g, "").trim();
  if (!cleaned) return "https://www.vodafone.com.tr";
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) return cleaned;
  if (cleaned.startsWith("//")) return `https:${cleaned}`;
  return `https://www.vodafone.com.tr${cleaned.startsWith("/") ? "" : "/"}${cleaned}`;
}

export function parseVodafoneTariffHtml(
  html: string,
  kind: "postpaid" | "prepaid"
): ScrapedProduct[] {
  const $ = cheerio.load(html);
  const results: ScrapedProduct[] = [];
  const seen = new Set<string>();

  $('[id^="tariff-container-"]').each((index, el) => {
    const card = $(el);
    const rawId = card.attr("id")?.replace("tariff-container-", "") || "";
    const text = card.text().replace(/\s+/g, " ").trim();
    if (!text) return;

    const title =
      card.find("strong").first().text().replace(/\s+/g, " ").trim() ||
      card.find("h2, h3, h4").first().text().replace(/\s+/g, " ").trim();
    if (!title || title.length < 3) return;

    const priceMatch =
      text.match(/₺\s*([\d.,]+)\s*\/\s*ay/i) ||
      text.match(/([\d.,]+)\s*(?:₺|TL)\s*(?:\/\s*ay)?/i);
    const price = priceMatch ? parseTurkishNumber(priceMatch[1]) : null;
    if (!price) return;

    const gbMatch = text.match(/(\d+\s*GB|Sınırsız\s+GB)/i);
    const dkMatch = text.match(/(\d+\s*DK)/i);
    const smsMatch = text.match(/(\d+\s*SMS)/i);

    const externalId = `vdf-tariff-${kind}-${rawId || slugifyTr(title)}`;
    if (seen.has(externalId)) return;
    seen.add(externalId);

    const section = card.closest(".tariff-section");
    const sectionImg =
      section.find("img.section-image").attr("src") || DEFAULT_TARIFF_IMAGE;
    const sectionTitle = section.find(".section-title").text().replace(/\s+/g, " ").trim();

    const specs: Record<string, string> = {};
    if (gbMatch) specs["İnternet"] = gbMatch[1];
    if (dkMatch) specs["Konuşma"] = dkMatch[1];
    if (smsMatch) specs["SMS"] = smsMatch[1];
    specs["Tip"] = kind === "postpaid" ? "Faturalı" : "Faturasız";

    results.push({
      externalId,
      slug: `tarife-${kind}-${slugifyTr(title)}-${rawId || index}`.slice(0, 110),
      title,
      subtitle: sectionTitle || (kind === "postpaid" ? "Vodafone Faturalı Tarife" : "Vodafone Faturasız Paket"),
      description: `${title} — ${Object.values(specs).join(" • ")}.`,
      category: "TARIFF",
      brand: sectionTitle.includes("Red")
        ? "Vodafone Red"
        : sectionTitle.includes("FreeZone")
          ? "Vodafone FreeZone"
          : "Vodafone",
      price,
      installmentPrice: null,
      installmentMonths: null,
      specs,
      imageUrl: normalizeUrl(sectionImg),
      targetUrl:
        kind === "postpaid"
          ? "https://www.vodafone.com.tr/numara-tasima-yeni-hat/tarifeler/MNP/postpaid/ALL"
          : "https://www.vodafone.com.tr/numara-tasima-yeni-hat/tarifeler/MNP/prepaid/ALL",
      isFeatured: index < 4 && kind === "postpaid",
    });
  });

  return results;
}

export function parseVodafoneHomeInternetHtml(html: string): ScrapedProduct[] {
  const $ = cheerio.load(html);
  const results: ScrapedProduct[] = [];
  const seen = new Set<string>();

  $('a[href*="tarifeId="]').each((index, el) => {
    const link = $(el);
    const href = link.attr("href") || "";
    const idMatch = href.match(/tarifeId=(\d+)/);
    const tarifeId = idMatch?.[1] || String(index);

    const card = link.closest(".card-tariff-2, .card-body");
    if (card.length === 0) return;
    const text = card.text().replace(/\s+/g, " ").trim();
    if (!text.includes("Mbps")) return;

    const speedMatch = text.match(/(\d+\s*Mbps)/i);
    const priceMatch =
      text.match(/₺\s*([\d.,]+)\s*\/\s*ay/i) ||
      text.match(/([\d.,]+)\s*(?:₺|TL)\s*\/\s*ay/i);
    const price = priceMatch ? parseTurkishNumber(priceMatch[1]) : null;
    if (!price || !speedMatch) return;

    const titleMatch = text.match(/(Vodafone\s+Fiber\s+\d+|Evde\s+İnternet[^\n₺]{3,40})/i);
    const title = titleMatch
      ? titleMatch[1].trim()
      : `Vodafone Fiber ${speedMatch[1]} Ev İnterneti`;

    const externalId = `vdf-fiber-${tarifeId}`;
    if (seen.has(externalId)) return;
    seen.add(externalId);

    results.push({
      externalId,
      slug: `ev-interneti-${slugifyTr(title)}-${tarifeId}`.slice(0, 110),
      title,
      subtitle: `${speedMatch[1]} Limitsiz Fiber • Wi-Fi 6 Modem`,
      description: `${title} (${speedMatch[1]}) — 12 ay sabit fiyat ve kurulum avantajıyla Vodafone Ev İnterneti paketi.`,
      category: "HOME_INTERNET",
      brand: "Vodafone Fiber",
      price,
      installmentPrice: null,
      installmentMonths: null,
      specs: {
        Hız: speedMatch[1],
        Kota: "Limitsiz",
        Modem: "Wi-Fi 6 Dahil",
      },
      imageUrl: DEFAULT_FIBER_IMAGE,
      targetUrl: normalizeUrl(href),
      isFeatured: index < 3,
    });
  });

  return results;
}

export function parseVodafoneDevicesHtml(html: string): ScrapedProduct[] {
  const $ = cheerio.load(html);
  const results: ScrapedProduct[] = [];
  const seen = new Set<string>();

  $('a[href*="/faturaya-ek/"][href*="/p/"]').each((index, el) => {
    const link = $(el);
    const href = link.attr("href") || "";
    const matchedCard = link.closest(
      "div[class*='card'], div[class*='Card'], div[class*='product'], div[class*='Product'], .swiper-slide, li"
    );
    const container = matchedCard.length ? matchedCard : link.parent();
    const cardText = (link.text() + " " + container.text()).replace(/\s+/g, " ").trim();

    const img = link.find("img").first().length
      ? link.find("img").first()
      : container.find("img").first();
    const imgSrc = img.attr("src") || img.attr("data-src") || "";

    const altTitle = img.attr("alt")?.replace(/\s+/g, " ").trim() || "";
    const headingEl = container.find("h2, h3, h4, strong, [class*='title'], [class*='Title'], [class*='name'], [class*='Name']").first();
    const headingTitle = headingEl.text().replace(/\s+/g, " ").trim();

    const rawCandidate = altTitle.length > 4 && /iphone|samsung|xiaomi|redmi|oppo|tecno|vivo|realme|honor|huawei|ipad|watch|buds/i.test(altTitle)
      ? altTitle
      : headingTitle.length > 4
        ? headingTitle
        : altTitle;

    const rawTitle = rawCandidate
      .replace(/x\d+\s*Ay\s*/gi, "")
      .replace(/Promocode.*$/i, "")
      .replace(/^(Apple|Samsung|Xiaomi|Redmi|OPPO|Tecno|Vivo|Realme|Honor|Huawei)(?=[A-Za-z0-9])/i, "$1 ")
      .trim();

    if (!rawTitle || rawTitle.length < 4 || !imgSrc) return;
    if (!/iphone|samsung|xiaomi|redmi|oppo|tecno|vivo|realme|honor|huawei|ipad|watch|buds/i.test(rawTitle)) {
      return;
    }

    const slugPart = slugifyTr(href.split("/faturaya-ek/")[1]?.split("/p/")[0] || rawTitle);
    const externalId = `vdf-device-${slugPart}`;
    if (seen.has(externalId)) return;
    seen.add(externalId);

    const installmentMatch = cardText.match(/([\d.,]+)\s*(?:₺|TL)\s*(?:\/\s*ay|x\s*(\d+))/i);
    const monthsMatch = cardText.match(/(\d+)\s*Ay/i);
    const installmentMonths = monthsMatch ? Number(monthsMatch[1]) : 12;
    const installmentPrice = installmentMatch ? parseTurkishNumber(installmentMatch[1]) : null;

    const cashMatch = cardText.match(/Peşin[^0-9]*([\d.,]+)\s*(?:₺|TL)/i);
    const cashPrice =
      (cashMatch ? parseTurkishNumber(cashMatch[1]) : null) ??
      (installmentPrice ? installmentPrice * installmentMonths : 24999);

    const brandMatch = rawTitle.match(
      /^(Apple|Samsung|Xiaomi|Redmi|OPPO|Tecno|Vivo|Realme|Honor|Huawei)/i
    );
    const brand = brandMatch ? brandMatch[1] : "Vodafone Cihaz";

    results.push({
      externalId,
      slug: `cihaz-${slugPart}`.slice(0, 110),
      title: rawTitle,
      subtitle: installmentPrice
        ? `Faturaya Ek ${installmentMonths} Ay x ${installmentPrice} TL`
        : "Vodafone Faturaya Ek Cihaz",
      description: `${rawTitle} — Vodafone Türkiye güvencesiyle peşin veya faturaya ek taksit seçenekleriyle.`,
      category: "DEVICE",
      brand,
      price: cashPrice,
      installmentPrice,
      installmentMonths: installmentPrice ? installmentMonths : null,
      specs: {
        Marka: brand,
        Taksit: installmentPrice ? `${installmentMonths} Ay` : "Peşin",
        Bağlantı: rawTitle.includes("5G") ? "5G" : "4.5G / 5G",
      },
      imageUrl: normalizeUrl(imgSrc),
      targetUrl: normalizeUrl(href),
      isFeatured: index < 4,
    });
  });

  return results;
}

export async function fetchAllVodafoneCatalog(): Promise<{
  products: ScrapedProduct[];
  errors: string[];
}> {
  const products: ScrapedProduct[] = [];
  const errors: string[] = [];

  const fetchHtml = async (url: string) => {
    const res = await fetch(url, {
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
    return res.text();
  };

  const tasks = [
    fetchHtml("https://www.vodafone.com.tr/numara-tasima-yeni-hat/tarifeler/MNP/postpaid/ALL").then(
      (h) => parseVodafoneTariffHtml(h, "postpaid")
    ),
    fetchHtml("https://www.vodafone.com.tr/numara-tasima-yeni-hat/tarifeler/MNP/prepaid/ALL").then(
      (h) => parseVodafoneTariffHtml(h, "prepaid")
    ),
    fetchHtml("https://www.vodafone.com.tr/net/ev-internet-paketi-fiyatlari").then((h) =>
      parseVodafoneHomeInternetHtml(h)
    ),
    fetchHtml("https://www.vodafone.com.tr/faturaya-ek/telefonlar").then((h) =>
      parseVodafoneDevicesHtml(h)
    ),
    fetchHtml("https://www.vodafone.com.tr/faturaya-ek/yenilenmis").then((h) =>
      parseVodafoneDevicesHtml(h)
    ),
  ];

  const settled = await Promise.allSettled(tasks);
  for (const r of settled) {
    if (r.status === "fulfilled") {
      products.push(...r.value);
    } else {
      errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
    }
  }

  return { products, errors };
}
