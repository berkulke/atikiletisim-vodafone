import { describe, expect, it } from "vitest";
import {
  parseVodafoneDevicesHtml,
  parseVodafoneHomeInternetHtml,
  parseVodafoneTariffHtml,
} from "./vodafone-catalog-scraper";

describe("vodafone-catalog-scraper", () => {
  it("parses postpaid tariff cards accurately", () => {
    const html = `
      <div class="tariff-section">
        <img class="section-image" src="https://cms.vodafone.com.tr/static/c2d/img/content/25-11/30/online-ozel.png" />
        <p class="section-title">Online'a Özel Tarifeler</p>
        <div id="tariff-container-120798">
          <p><strong>5G Online Plus 5GB Paketi</strong></p>
          <span>5 GB 1000 DK + 250 SMS ₺315/ay</span>
        </div>
      </div>
    `;
    const list = parseVodafoneTariffHtml(html, "postpaid");
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      externalId: "vdf-tariff-postpaid-120798",
      title: "5G Online Plus 5GB Paketi",
      category: "TARIFF",
      price: 315,
    });
  });

  it("parses home internet packages from card-tariff-2", () => {
    const html = `
      <div class="card-tariff-2">
        <div class="card-body">
          <span>Vodafone Fiber 200 200 Mbps Fiber İnternet ₺889/ay</span>
          <a href="/evde-internet/home?tarifeId=3231">Adresimi sorgula</a>
        </div>
      </div>
    `;
    const list = parseVodafoneHomeInternetHtml(html);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      externalId: "vdf-fiber-3231",
      category: "HOME_INTERNET",
      price: 889,
    });
  });

  it("parses faturaya-ek device cards", () => {
    const html = `
      <div class="device-wrap">
        <a href="https://www.vodafone.com.tr/faturaya-ek/samsung-galaxy-a27/p/telefonlar">
          <img src="https://cms.vodafone.com.tr/static/img/content/phone.jpg" alt="Samsung Galaxy A27 5G" />
        </a>
        <p>Samsung Galaxy A27 5G</p>
        <span>12 Ay 2.499 TL / ay</span>
      </div>
    `;
    const list = parseVodafoneDevicesHtml(html);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      category: "DEVICE",
      brand: "Samsung",
      installmentMonths: 12,
      installmentPrice: 2499,
    });
  });
});
