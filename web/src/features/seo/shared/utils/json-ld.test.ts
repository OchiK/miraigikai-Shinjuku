import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  applyLocalizedContent,
  keepJapaneseContent,
} from "@/features/i18n/shared/utils/apply-localized-content";
import {
  buildBillJsonLd,
  buildCouncilorJsonLd,
  buildHomeJsonLd,
  serializeJsonLd,
} from "./json-ld";

const base = "https://example.org";
const bill = {
  id: "bill-1",
  name: "公式の日本語議案名",
  published_at: "2026-10-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  pdf_url: "https://www.city.shinjuku.lg.jp/bill.pdf",
  overview_pdf_url: null,
  source_page_url: "https://www.city.shinjuku.lg.jp/bills",
  decision_source_url: null,
  bill_content: {
    id: "content-1",
    bill_id: "bill-1",
    difficulty_level: "normal" as const,
    title: "解説の題名",
    summary: "日本語の要約",
    content: "日本語の本文",
    created_at: "2026-10-01T00:00:00Z",
    updated_at: "2026-10-01T00:00:00Z",
  },
  council_session: {
    id: "session-1",
    name: "令和8年第3回定例会",
    slug: "r8-3",
    council_url: null,
  },
};

describe("JSON-LDのシリアライズ", () => {
  it("スクリプト区切りと区切り文字をエスケープして元の値に復元できる", () => {
    const data = { value: "</script><script>alert(1)</script>&\u2028\u2029" };
    const result = serializeJsonLd(data);
    expect(result).not.toMatch(/[<>&\u2028\u2029]/);
    for (const escapedCharacter of [
      "\\u003c",
      "\\u003e",
      "\\u0026",
      "\\u2028",
      "\\u2029",
    ]) {
      expect(result).toContain(escapedCharacter);
    }
    expect(JSON.parse(result)).toEqual(data);
  });
});

describe("ホームの構造化データ", () => {
  it("市民の運営者とサイトを固定のIDで示す", () => {
    const [website, operator] = buildHomeJsonLd(base)["@graph"];
    expect(website).toMatchObject({
      "@type": "WebSite",
      "@id": `${base}/#website`,
      name: siteConfig.siteName,
      alternateName: siteConfig.english.siteName,
      url: base,
      inLanguage: "ja",
      publisher: { "@id": `${base}/#operator` },
    });
    expect(operator).toEqual({
      "@type": "Person",
      "@id": `${base}/#operator`,
      name: siteConfig.operator.name,
      url: siteConfig.operator.contactUrl,
    });
  });
});

describe("議案の構造化データ", () => {
  it("表示する解説・公式出典・会期のパンくずに一致する", () => {
    const [article, breadcrumbs] = buildBillJsonLd(base, bill, null)["@graph"];
    expect(article).toMatchObject({
      "@type": "Article",
      headline: bill.name,
      alternativeHeadline: bill.bill_content.title,
      description: bill.bill_content.summary,
      datePublished: bill.published_at,
      dateModified: bill.updated_at,
      inLanguage: "ja",
      url: `${base}/bills/bill-1`,
      isBasedOn: [bill.pdf_url, bill.source_page_url],
      about: { "@type": "Thing", name: bill.council_session.name },
      publisher: { "@id": `${base}/#operator`, name: siteConfig.operator.name },
      isPartOf: { "@id": `${base}/#website` },
    });
    expect(breadcrumbs).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, item: `${base}/` },
        { position: 2, item: `${base}/sessions/r8-3/bills` },
        { position: 3, item: `${base}/bills/bill-1` },
      ],
    });
    expect(JSON.stringify(article)).not.toMatch(/Legislation/);
  });

  it("未設定の日付・解説・出典リンク・会期を省略する", () => {
    const [article, breadcrumbs] = buildBillJsonLd(
      base,
      {
        ...bill,
        published_at: null,
        bill_content: undefined,
        council_session: null,
        pdf_url: null,
        source_page_url: null,
      },
      null
    )["@graph"];
    for (const field of [
      "datePublished",
      "description",
      "alternativeHeadline",
      "isBasedOn",
      "about",
    ])
      expect(article).not.toHaveProperty(field);
    expect(breadcrumbs).toHaveProperty(
      "itemListElement",
      expect.arrayContaining([
        expect.objectContaining({ position: 2, item: `${base}/bills/bill-1` }),
      ])
    );
  });

  it.each([
    null,
    "",
    "  ",
  ])("スラッグが空なら会期のパンくずを省略する（%s）", (slug) => {
    const [, breadcrumbs] = buildBillJsonLd(
      base,
      { ...bill, council_session: { ...bill.council_session, slug } },
      null
    )["@graph"];
    expect(breadcrumbs).toHaveProperty(
      "itemListElement",
      expect.arrayContaining([
        expect.objectContaining({ position: 2, item: `${base}/bills/bill-1` }),
      ])
    );
    expect(JSON.stringify(breadcrumbs)).not.toContain("/sessions/");
  });

  it("公式の日本語議案名を保持して承認済み英語解説を反映する", () => {
    const localized = applyLocalizedContent(bill, "en", {
      kind: "translated",
      source: bill.bill_content,
      translation: {
        bill_content_id: "content-1",
        locale: "en",
        title: "English title",
        summary: "English summary",
        content: "English content",
        source_hash: "v1:x",
        status: "reviewed",
      },
    });
    const [article] = buildBillJsonLd(
      base,
      localized.bill,
      localized.localization
    )["@graph"];
    expect(article).toMatchObject({
      headline: bill.name,
      alternativeHeadline: "English title",
      description: "English summary",
      inLanguage: "en",
    });
  });

  it("英語設定でも日本語にフォールバックした場合は日本語と示す", () => {
    const localized = keepJapaneseContent(bill, "en");
    const [article] = buildBillJsonLd(
      base,
      localized.bill,
      localized.localization
    )["@graph"];
    expect(article).toMatchObject({
      headline: bill.name,
      alternativeHeadline: bill.bill_content.title,
      description: bill.bill_content.summary,
      inLanguage: "ja",
    });
  });
});

describe("議員の構造化データ", () => {
  const councilor = {
    id: "member-1",
    name: "議員の名前",
    nameKana: "ぎいんのなまえ",
    officialUrl: "https://example.org/official",
    xUrl: "https://x.com/member",
    websiteUrl: "https://example.org/member",
  };
  it("公式・X・ウェブサイトの順にリンクを示し現職の議会所属を示す", () => {
    const [person, breadcrumbs] = buildCouncilorJsonLd(base, councilor)[
      "@graph"
    ];
    expect(person).toMatchObject({
      "@type": "Person",
      name: councilor.name,
      alternateName: councilor.nameKana,
      url: `${base}/councilors/member-1`,
      sameAs: [councilor.officialUrl, councilor.xUrl, councilor.websiteUrl],
      jobTitle: "新宿区議会議員",
      memberOf: {
        "@type": "Organization",
        name: siteConfig.councilName,
        url: siteConfig.councilBaseUrl,
      },
      mainEntityOfPage: { isPartOf: { "@id": `${base}/#website` } },
    });
    expect(breadcrumbs).toMatchObject({
      itemListElement: [
        { position: 1, item: `${base}/` },
        { position: 2, item: `${base}/councilors` },
        { position: 3, item: `${base}/councilors/member-1` },
      ],
    });
  });
  it("未設定のリンクと空の読み仮名を省略する", () => {
    const [person] = buildCouncilorJsonLd(base, {
      ...councilor,
      nameKana: "",
      officialUrl: null,
      xUrl: null,
      websiteUrl: null,
    })["@graph"];
    expect(person).not.toHaveProperty("sameAs");
    expect(person).not.toHaveProperty("alternateName");
  });
});
