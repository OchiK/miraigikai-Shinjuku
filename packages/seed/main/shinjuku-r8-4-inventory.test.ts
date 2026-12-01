import { describe, expect, it } from "vitest";
import {
  R8_4_COUNCIL_SESSION_URL,
  R8_4_KEY_NAMESPACE,
  R8_4_SESSION,
  R8_4_SUBMISSIONS_URL,
  buildR8_4ItemKey,
  r8FourthSessionItems,
  toR8_4BillInsert,
  toR8_4BillInserts,
  type R8_4SessionItem,
} from "./shinjuku-r8-4-inventory";

// 計画の Source Facts（2026-12-01 確認）にある全文PDFのID。
const FULL_TEXT_IDS = [
  "000471815",
  "000471816",
  "000471817",
  "000471818",
  "000471819",
  "000471834",
  "000471835",
  "000471836",
  "000471843",
  "000471844",
  "000471845",
  "000471846",
  "000471847",
  "000471848",
  "000471849",
  "000471850",
  "000471851",
  "000471852",
  "000471853",
];
const TITLES = [
  "令和8年度新宿区一般会計補正予算（第6号）",
  "令和8年度新宿区国民健康保険特別会計補正予算（第2号）",
  "新宿区次世代育成協議会条例の一部を改正する等の条例",
  "新宿区リサイクル及び一般廃棄物の処理に関する条例の一部を改正する条例",
  "新宿区立四谷小学校及び四谷子ども園機械設備改修その他工事請負契約",
  ...Array.from({ length: 14 }, () => "公の施設の指定管理者の指定について"),
];

describe("令和8年第4回定例会インベントリ", () => {
  it("会期と一次資料URLは公式ページの記載どおりで、非アクティブ", () => {
    expect(R8_4_SUBMISSIONS_URL).toBe(
      "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109.html"
    );
    expect(R8_4_COUNCIL_SESSION_URL).toBe(
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html"
    );
    expect(R8_4_SESSION).toEqual({
      name: "令和8年 第4回定例会",
      slug: "r8-4",
      council_url: R8_4_SUBMISSIONS_URL,
      start_date: "2026-11-27",
      end_date: "2026-12-11",
      is_active: false,
    });
  });

  it("第81〜99号議案の19件を原文の件名・順序で持つ", () => {
    expect(r8FourthSessionItems).toHaveLength(19);
    expect(r8FourthSessionItems.map((item) => item.officialLabel)).toEqual(
      Array.from({ length: 19 }, (_, i) => `第${81 + i}号議案`)
    );
    expect(r8FourthSessionItems.map((item) => item.officialTitle)).toEqual(
      TITLES
    );
    expect(r8FourthSessionItems.map((item) => item.itemNumber)).toEqual(
      Array.from({ length: 19 }, (_, i) => 81 + i)
    );
    for (const item of r8FourthSessionItems) {
      expect(item).toMatchObject({
        itemType: "gian",
        decision: null,
        hasPublishableContent: false,
        reviewCompleted: false,
      });
    }
  });

  it("全文PDFと概要PDFは確認済みの9桁IDを指し、全文に重複がない", () => {
    const pdfs = r8FourthSessionItems.map((item) => item.fullTextPdfUrl);
    expect(new Set(pdfs).size).toBe(19);
    for (const [i, item] of r8FourthSessionItems.entries()) {
      expect(FULL_TEXT_IDS[i]).toMatch(/^\d{9}$/);
      expect(item.fullTextPdfUrl).toBe(
        `https://www.city.shinjuku.lg.jp/content/${FULL_TEXT_IDS[i]}.pdf`
      );
      expect(item.overviewPdfUrl).toBe(
        `https://www.city.shinjuku.lg.jp/content/${i < 2 ? "000471195" : "000471282"}.pdf`
      );
      expect(item.overviewPdfUrl).toMatch(/\/\d{9}\.pdf$/);
    }
  });

  it("全19件を未公開・未レビュー・未議決のDB行に変換する", () => {
    const bills = toR8_4BillInserts();
    expect(R8_4_KEY_NAMESPACE).toBe("shinjuku-2026-r4");
    expect(bills).toHaveLength(19);
    expect(new Set(bills.map((bill) => bill.slug)).size).toBe(19);
    for (const [i, bill] of bills.entries()) {
      expect(bill).toEqual({
        name: TITLES[i],
        bill_number: `第${81 + i}号議案`,
        slug: `shinjuku-2026-r4-gian-${81 + i}`,
        status: "submitted",
        status_note: null,
        publish_status: "coming_soon",
        is_review_completed: false,
        published_at: null,
        is_featured: false,
        thumbnail_url: null,
        source_page_url: R8_4_SUBMISSIONS_URL,
        decision_source_url: null,
        pdf_url: r8FourthSessionItems[i].fullTextPdfUrl,
        overview_pdf_url: r8FourthSessionItems[i].overviewPdfUrl,
      });
    }
  });

  it("公開可能な解説がある議案は published に変換する", () => {
    const item: R8_4SessionItem = {
      ...r8FourthSessionItems[0],
      hasPublishableContent: true,
    };
    expect(toR8_4BillInsert(item).publish_status).toBe("published");
  });

  it("議決結果がある案件は議決結果の出典URLを持つ", () => {
    for (const item of r8FourthSessionItems) {
      if (item.decision !== null) {
        expect(item.decisionSourceUrl).toBeTruthy();
      }
    }
  });

  it("将来の同意・諮問・議員提出議案と議決結果も変換できる", () => {
    const source = "https://example.jp/future-result";
    const cases = [
      ["doui", "同意", "approved", "本会議で同意"],
      ["shimon", "決定", "reported", "本会議で決定"],
      ["giin", "否決", "rejected", "本会議で否決"],
    ] as const;
    for (const [itemType, decision, status, statusNote] of cases) {
      const item: R8_4SessionItem = {
        ...r8FourthSessionItems[0],
        itemType,
        itemNumber: 1,
        decision,
        sourcePageUrl: R8_4_COUNCIL_SESSION_URL,
        decisionSourceUrl: source,
      };
      expect(buildR8_4ItemKey(item)).toBe(`shinjuku-2026-r4-${itemType}-1`);
      expect(toR8_4BillInserts([item])).toEqual([toR8_4BillInsert(item)]);
      expect(toR8_4BillInsert(item)).toMatchObject({
        status,
        status_note: statusNote,
        source_page_url: R8_4_COUNCIL_SESSION_URL,
        decision_source_url: source,
      });
    }
  });
});
