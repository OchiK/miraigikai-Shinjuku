import { describe, expect, it } from "vitest";
import {
  R8_4_COUNCIL_SESSION_URL,
  R8_4_DECISIONS_URL,
  R8_4_KEY_NAMESPACE,
  R8_4_SESSION,
  R8_4_SUBMISSIONS_URL,
  buildR8_4ItemKey,
  r8FourthSessionItems,
  toR8_4BillInsert,
  toR8_4BillInserts,
  type R8_4SessionItem,
} from "./shinjuku-r8-4-inventory";

// 保存した提出議案ページと照合済みの全文PDFのID。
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
  "000472821",
  "000472822",
  "000472823",
  "000472824",
  "000472825",
  "000472828",
  "000472829",
  "000472830",
  "000472831",
  "000472832",
  "000472833",
  "000472834",
  "000472835",
  "000472836",
  "000472837",
  "000472838",
  "000472839",
];
const TITLES = [
  "令和8年度新宿区一般会計補正予算（第6号）",
  "令和8年度新宿区国民健康保険特別会計補正予算（第2号）",
  "新宿区次世代育成協議会条例の一部を改正する等の条例",
  "新宿区リサイクル及び一般廃棄物の処理に関する条例の一部を改正する条例",
  "新宿区立四谷小学校及び四谷子ども園機械設備改修その他工事請負契約",
  ...Array.from({ length: 14 }, () => "公の施設の指定管理者の指定について"),
  "令和8年度新宿区一般会計補正予算（第7号）",
  "令和8年度新宿区国民健康保険特別会計補正予算（第3号）",
  "令和8年度新宿区介護保険特別会計補正予算（第3号）",
  "令和8年度新宿区後期高齢者医療特別会計補正予算（第2号）",
  "新宿区議会議員の議員報酬及び費用弁償等に関する条例の一部を改正する条例",
  "新宿区長及び副区長の給料等及び旅費条例の一部を改正する条例",
  "新宿区監査委員の給料等に関する条例の一部を改正する条例",
  "新宿区選挙管理委員会の委員等の報酬及び費用弁償に関する条例の一部を改正する条例",
  "新宿区教育委員会教育長の給料等及び勤務等に関する条例の一部を改正する条例",
  "新宿区教育委員会の委員の報酬及び費用弁償に関する条例の一部を改正する条例",
  "新宿区職員の給与に関する条例の一部を改正する条例",
  "新宿区一般職の任期付職員の採用及び給与の特例に関する条例の一部を改正する条例",
  "新宿区会計年度任用職員の給与及び費用弁償に関する条例の一部を改正する条例",
  "新宿区職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
  "新宿区幼稚園教育職員の給与に関する条例の一部を改正する条例",
  "新宿区幼稚園教育職員の給与等に関する特別措置に関する条例の一部を改正する条例",
  "新宿区幼稚園教育職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
];

const DECISIONS_ONLY_ITEMS: R8_4SessionItem[] = [
  {
    itemType: "doui",
    itemNumber: 2,
    officialLabel: "同意第2号",
    officialTitle: "新宿区名誉区民選定の同意について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    sourcePageUrl: R8_4_DECISIONS_URL,
    decision: "同意",
    hasPublishableContent: false,
    reviewCompleted: false,
  },
  {
    itemType: "shimon",
    itemNumber: 4,
    officialLabel: "諮問第4号",
    officialTitle: "人権擁護委員候補者の推薦に関する意見の聴取について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    sourcePageUrl: R8_4_DECISIONS_URL,
    decision: "決定",
    hasPublishableContent: false,
    reviewCompleted: false,
  },
];

const PDF_ORIGIN = "https://www.city.shinjuku.lg.jp/content";

describe("令和8年第4回定例会インベントリ", () => {
  it("議員提出15〜20号の出典・判定・公開対象を固定する", () => {
    const giin = r8FourthSessionItems.filter((item) => item.itemType === "giin");
    expect(giin).toHaveLength(6);
    for (const [i, item] of giin.entries()) {
      const n = 15 + i;
      expect(item.itemNumber).toBe(n);
      expect(item.officialLabel).toBe(`議員提出議案第${n}号`);
      expect(item.decision).toBe(n < 17 ? "否決" : "原案可決");
      expect(item.decisionSourceUrl).toBe(`${PDF_ORIGIN}/000473494.pdf`);
      expect(item.fullTextPdfUrl).toBe(n < 18 ? null : `${PDF_ORIGIN}/0004730${n + 29}.pdf`);
      expect(item.overviewPdfUrl).toBe(n < 18 ? `${PDF_ORIGIN}/000473494.pdf` : null);
      expect(item.sourcePageUrl).toBe(R8_4_COUNCIL_SESSION_URL);
      expect(item.hasPublishableContent).toBe(true);
      expect(item.reviewCompleted).toBe(true);
    }
  });
  it("会期と一次資料URLは公式ページの記載どおりで、アクティブ", () => {
    expect(R8_4_SUBMISSIONS_URL).toBe(
      "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109.html"
    );
    expect(R8_4_DECISIONS_URL).toBe(
      "https://www.city.shinjuku.lg.jp/kusei/soumu01_002090_00019.html"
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
      is_active: true,
    });
  });

  it("第81〜116号議案、同意第2号、諮問第4号の順に公式の内容で登録する", () => {
    expect(r8FourthSessionItems).toHaveLength(44);
    expect(new Set(FULL_TEXT_IDS).size).toBe(36);
    const mayorItems = r8FourthSessionItems.slice(0, 36);
    const overviewId = (n: number) => {
      if (n <= 82) return "000471195";
      if (n <= 99) return "000471282";
      if (n <= 103) return "000472591";
      return "000472592";
    };

    for (const [i, item] of mayorItems.entries()) {
      const n = 81 + i;
      expect(FULL_TEXT_IDS[i]).toMatch(/^\d{9}$/);
      expect(item.overviewPdfUrl).toMatch(/\/\d{9}\.pdf$/);
      expect(item).toStrictEqual({
        itemType: "gian",
        itemNumber: n,
        officialLabel: `第${n}号議案`,
        officialTitle: TITLES[i],
        fullTextPdfUrl: `${PDF_ORIGIN}/${FULL_TEXT_IDS[i]}.pdf`,
        overviewPdfUrl: `${PDF_ORIGIN}/${overviewId(n)}.pdf`,
        decision: "原案可決",
        hasPublishableContent: true,
        reviewCompleted: true,
      });
    }
    expect(r8FourthSessionItems.slice(36, 38)).toStrictEqual(DECISIONS_ONLY_ITEMS);
  });

  it("36議案を原案可決のDB行に変換し、第81〜116号を公開する", () => {
    const bills = toR8_4BillInserts();
    expect(R8_4_KEY_NAMESPACE).toBe("shinjuku-2026-r4");
    expect(bills).toHaveLength(44);
    expect(new Set(bills.map((bill) => bill.slug)).size).toBe(44);
    for (const [i, bill] of bills.slice(0, 36).entries()) {
      const n = 81 + i;
      expect(bill).toEqual({
        name: TITLES[i],
        bill_number: `第${n}号議案`,
        slug: `shinjuku-2026-r4-gian-${n}`,
        status: "approved",
        status_note: "本会議で原案可決",
        publish_status: "published",
        is_review_completed: true,
        published_at: null,
        is_featured: false,
        thumbnail_url: null,
        source_page_url: R8_4_SUBMISSIONS_URL,
        decision_source_url: R8_4_DECISIONS_URL,
        pdf_url: r8FourthSessionItems[i].fullTextPdfUrl,
        overview_pdf_url: r8FourthSessionItems[i].overviewPdfUrl,
      });
    }
  });

  it("同意と諮問の公式結果・出典を持つ準備中のDB行を作る", () => {
    const bills = toR8_4BillInserts().slice(36, 38);
    expect(bills).toHaveLength(2);
    expect(bills[0]).toMatchObject({
      slug: "shinjuku-2026-r4-doui-2",
      status: "approved",
      status_note: "本会議で同意",
    });
    expect(bills[1]).toMatchObject({
      slug: "shinjuku-2026-r4-shimon-4",
      status: "reported",
      status_note: "本会議で決定",
    });
    for (const [i, bill] of bills.entries()) {
      expect(bill).toMatchObject({
        name: DECISIONS_ONLY_ITEMS[i].officialTitle,
        bill_number: DECISIONS_ONLY_ITEMS[i].officialLabel,
        publish_status: "coming_soon",
        is_review_completed: false,
        pdf_url: null,
        overview_pdf_url: null,
        source_page_url: R8_4_DECISIONS_URL,
        decision_source_url: R8_4_DECISIONS_URL,
      });
    }
  });

  it("未議決の案件には議決結果ページを補わない", () => {
    const bill = toR8_4BillInsert({
      ...r8FourthSessionItems[0],
      decision: null,
    });
    expect(bill).toMatchObject({
      status: "submitted",
      status_note: null,
      decision_source_url: null,
    });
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
