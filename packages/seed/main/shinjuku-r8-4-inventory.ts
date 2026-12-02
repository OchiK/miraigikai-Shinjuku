import type { Database } from "@mirai-gikai/supabase";
import {
  type R8_3SessionItem,
  toR8_3BillResult,
} from "./shinjuku-r8-3-inventory";

type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
type CouncilSessionInsert =
  Database["public"]["Tables"]["council_sessions"]["Insert"];

/**
 * 令和8年第4回定例会の区長提出議案。2026-12-01 に確認された一次資料の
 * 識別名・件名・PDFを転記する。第81〜99号は3難易度の解説を作成。
 * 台帳: docs/verification/20261202_1500_claim-ledger-r8-4.csv
 * 全19件を reviewCompleted とし、R8-4をアクティブにする。
 * 独立レビューと承認後の本番投入で反映する。
 * 2026-12-02時点の保存資料には議決結果が掲載されていない。
 * 提出議案ページは毎年再利用されるため、翌年のURL差し替えに注意する。
 */
export const R8_4_SUBMISSIONS_URL =
  "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109.html";
export const R8_4_COUNCIL_SESSION_URL =
  "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html";

/** 同意・諮問・議員提出議案と将来の議決結果も表現できる。 */
export type R8_4SessionItem = R8_3SessionItem;

export const R8_4_SESSION: CouncilSessionInsert = {
  name: "令和8年 第4回定例会",
  slug: "r8-4",
  council_url: R8_4_SUBMISSIONS_URL,
  start_date: "2026-11-27",
  end_date: "2026-12-11",
  is_active: true,
};

export const r8FourthSessionItems: R8_4SessionItem[] = [
  {
    itemType: "gian",
    itemNumber: 81,
    officialLabel: "第81号議案",
    officialTitle: "令和8年度新宿区一般会計補正予算（第6号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471815.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471195.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 82,
    officialLabel: "第82号議案",
    officialTitle: "令和8年度新宿区国民健康保険特別会計補正予算（第2号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471816.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471195.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 83,
    officialLabel: "第83号議案",
    officialTitle: "新宿区次世代育成協議会条例の一部を改正する等の条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471817.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 84,
    officialLabel: "第84号議案",
    officialTitle:
      "新宿区リサイクル及び一般廃棄物の処理に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471818.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 85,
    officialLabel: "第85号議案",
    officialTitle:
      "新宿区立四谷小学校及び四谷子ども園機械設備改修その他工事請負契約",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471819.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 86,
    officialLabel: "第86号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471834.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 87,
    officialLabel: "第87号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471835.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 88,
    officialLabel: "第88号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471836.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 89,
    officialLabel: "第89号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471843.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 90,
    officialLabel: "第90号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471844.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 91,
    officialLabel: "第91号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471845.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 92,
    officialLabel: "第92号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471846.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 93,
    officialLabel: "第93号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471847.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 94,
    officialLabel: "第94号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471848.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 95,
    officialLabel: "第95号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471849.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 96,
    officialLabel: "第96号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471850.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 97,
    officialLabel: "第97号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471851.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 98,
    officialLabel: "第98号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471852.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 99,
    officialLabel: "第99号議案",
    officialTitle: "公の施設の指定管理者の指定について",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471853.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000471282.pdf",
    decision: null,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
];

export const R8_4_KEY_NAMESPACE = "shinjuku-2026-r4";

export function buildR8_4ItemKey(
  item: Pick<R8_4SessionItem, "itemType" | "itemNumber">
): string {
  return `${R8_4_KEY_NAMESPACE}-${item.itemType}-${item.itemNumber}`;
}

export function toR8_4BillInsert(item: R8_4SessionItem): BillInsert {
  const result = toR8_3BillResult(item.decision);
  return {
    name: item.officialTitle,
    bill_number: item.officialLabel,
    slug: buildR8_4ItemKey(item),
    status: result.status,
    status_note: result.statusNote,
    publish_status: item.hasPublishableContent ? "published" : "coming_soon",
    published_at: null,
    is_featured: false,
    is_review_completed: item.reviewCompleted,
    thumbnail_url: null,
    pdf_url: item.fullTextPdfUrl,
    overview_pdf_url: item.overviewPdfUrl,
    source_page_url: item.sourcePageUrl ?? R8_4_SUBMISSIONS_URL,
    // R8-4の議決結果ページができるまで、出典URLのフォールバックは設けない。
    decision_source_url: item.decisionSourceUrl ?? null,
  };
}

export function toR8_4BillInserts(
  items: R8_4SessionItem[] = r8FourthSessionItems
): BillInsert[] {
  return items.map(toR8_4BillInsert);
}
