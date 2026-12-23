import type { Database } from "@mirai-gikai/supabase";
import {
  type R8_3SessionItem,
  toR8_3BillResult,
} from "./shinjuku-r8-3-inventory";

type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
type CouncilSessionInsert =
  Database["public"]["Tables"]["council_sessions"]["Insert"];

/**
 * 令和8年第4回定例会の区長提出議案と議決結果ページに載る同意・諮問。
 * 第81〜99号の提出資料は2026-12-02の保存資料に基づく。
 * 追加案件と議決結果は2026-12-11更新の提出議案・議決結果ページから転記した。
 * 第100〜116号の解説は2026-12-12の保存資料に基づく。
 * 台帳: docs/verification/20261202_1500_claim-ledger-r8-4.csv
 * 議決結果ページには議決日と会派ごとの賛否の記載がない。
 * 議員提出議案第15〜20号は2026-12-21保存の審議結果PDF・会期ページ・意見書全文に基づく。
 * 18変種の台帳: docs/verification/20261221_1800_claim-ledger-r8-4-giin.csv。
 * 会議録で補う事項は不明と明記し、独立監査PASS後の公開を前提とする。
 * 提出議案ページは毎年再利用されるため、翌年のURL差し替えに注意する。
 */
export const R8_4_SUBMISSIONS_URL =
  "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109.html";
export const R8_4_DECISIONS_URL =
  "https://www.city.shinjuku.lg.jp/kusei/soumu01_002090_00019.html";
export const R8_4_COUNCIL_RESULTS_PDF =
  "https://www.city.shinjuku.lg.jp/content/000473494.pdf";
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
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
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 100,
    officialLabel: "第100号議案",
    officialTitle: "令和8年度新宿区一般会計補正予算（第7号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472821.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472591.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 101,
    officialLabel: "第101号議案",
    officialTitle: "令和8年度新宿区国民健康保険特別会計補正予算（第3号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472822.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472591.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 102,
    officialLabel: "第102号議案",
    officialTitle: "令和8年度新宿区介護保険特別会計補正予算（第3号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472823.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472591.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 103,
    officialLabel: "第103号議案",
    officialTitle: "令和8年度新宿区後期高齢者医療特別会計補正予算（第2号）",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472824.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472591.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 104,
    officialLabel: "第104号議案",
    officialTitle:
      "新宿区議会議員の議員報酬及び費用弁償等に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472825.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 105,
    officialLabel: "第105号議案",
    officialTitle: "新宿区長及び副区長の給料等及び旅費条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472828.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 106,
    officialLabel: "第106号議案",
    officialTitle: "新宿区監査委員の給料等に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472829.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 107,
    officialLabel: "第107号議案",
    officialTitle:
      "新宿区選挙管理委員会の委員等の報酬及び費用弁償に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472830.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 108,
    officialLabel: "第108号議案",
    officialTitle:
      "新宿区教育委員会教育長の給料等及び勤務等に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472831.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 109,
    officialLabel: "第109号議案",
    officialTitle:
      "新宿区教育委員会の委員の報酬及び費用弁償に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472832.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 110,
    officialLabel: "第110号議案",
    officialTitle: "新宿区職員の給与に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472833.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 111,
    officialLabel: "第111号議案",
    officialTitle:
      "新宿区一般職の任期付職員の採用及び給与の特例に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472834.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 112,
    officialLabel: "第112号議案",
    officialTitle:
      "新宿区会計年度任用職員の給与及び費用弁償に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472835.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 113,
    officialLabel: "第113号議案",
    officialTitle:
      "新宿区職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472836.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 114,
    officialLabel: "第114号議案",
    officialTitle: "新宿区幼稚園教育職員の給与に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472837.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 115,
    officialLabel: "第115号議案",
    officialTitle:
      "新宿区幼稚園教育職員の給与等に関する特別措置に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472838.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "gian",
    itemNumber: 116,
    officialLabel: "第116号議案",
    officialTitle:
      "新宿区幼稚園教育職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472839.pdf",
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000472592.pdf",
    decision: "原案可決",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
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
  {
    itemType: "giin",
    itemNumber: 15,
    officialLabel: "議員提出議案第15号",
    officialTitle: "新宿区立学校における学用品の給付に関する条例",
    fullTextPdfUrl: null,
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    decision: "否決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 16,
    officialLabel: "議員提出議案第16号",
    officialTitle: "新宿区立学校における修学旅行費の無償化に関する条例",
    fullTextPdfUrl: null,
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    decision: "否決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 17,
    officialLabel: "議員提出議案第17号",
    officialTitle: "新宿区議会の個人情報の保護に関する条例の一部を改正する条例",
    fullTextPdfUrl: null,
    overviewPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    decision: "原案可決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 18,
    officialLabel: "議員提出議案第18号",
    officialTitle: "火葬場の整備等に対する国の財政支援を求める意見書",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473047.pdf",
    overviewPdfUrl: null,
    decision: "原案可決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 19,
    officialLabel: "議員提出議案第19号",
    officialTitle:
      "地方公共団体の情報システム標準化に伴うセキュリティ対策の強化を求める意見書",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473048.pdf",
    overviewPdfUrl: null,
    decision: "原案可決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 20,
    officialLabel: "議員提出議案第20号",
    officialTitle:
      "医療的ケア児ならびに重症心身障害児者を社会全体で温かく守るための支援の充実を求める意見書",
    fullTextPdfUrl: "https://www.city.shinjuku.lg.jp/content/000473049.pdf",
    overviewPdfUrl: null,
    decision: "原案可決",
    decisionSourceUrl: "https://www.city.shinjuku.lg.jp/content/000473494.pdf",
    sourcePageUrl:
      "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00010.html",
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
  const result = toR8_3BillResult(item.decision, {
    committeeReferralOmitted: item.committeeReferralOmitted,
  });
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
    decision_source_url:
      item.decisionSourceUrl ??
      (item.decision === null ? null : R8_4_DECISIONS_URL),
  };
}

export function toR8_4BillInserts(
  items: R8_4SessionItem[] = r8FourthSessionItems
): BillInsert[] {
  return items.map(toR8_4BillInsert);
}
