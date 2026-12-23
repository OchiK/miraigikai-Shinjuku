import { COMMITTEE_REFERRAL_OMITTED_NOTE } from "@mirai-gikai/shared/bills/decision-label";
import type { Database } from "@mirai-gikai/supabase";
import {
  type ShinjukuDecision,
  toBillStatus,
} from "./shinjuku-r8-2-inventory";

type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];

type CouncilSessionInsert =
  Database["public"]["Tables"]["council_sessions"]["Insert"];

/**
 * 令和8年 第3回新宿区議会定例会（会期: 2026-09-16〜2026-10-15）の
 * 区長提出議案と議員提出議案のインベントリ。
 *
 * 識別番号・件名・全文PDF URL・概要PDF URL は、提出議案一覧ページとリンク先PDFの
 * 実物（2026-09-26 取得、全25ファイルが HTTP 200・application/pdf）と突合して確認した。
 * 推測・補完・要約は含まない。
 *
 * 議決結果は、閉会（2026-10-15）後に公開された公式の議決結果ページ
 * （R8_3_DECISIONS_URL、最終更新日 2026-10-15、2026-10-16 取得）の表記どおりに転記した。
 * 区長提出議案22件（第63〜80号議案の18件は原案可決、認定第1〜4号は認定）に加え、
 * 提出議案一覧ページに載らず議決結果ページにだけ載る同意第1号（同意）・諮問第1〜3号（決定）の
 * 4件も登録している（解説は作成しないため coming_soon・reviewCompleted: false）。
 * 議決日は同ページに記載がない。
 * 解説（やさしい／ふつう／くわしく）は P5-2 で区長提出議案の全22件を作成し、主張台帳
 * （docs/verification/20260930_0910_claim-ledger-r8-3.csv）で一次資料と突合した。
 * 公開レビュー（独立したファクトチェック）は完了済み。審議状況の節は議決結果ページで
 * 書き直し、台帳を突合し直した。
 *
 * 議員提出議案（第11〜14号）は区長提出議案の一覧ページにも議決結果ページにも載らない。
 * 識別名・件名は議会公式の会期ページ（2026-10-19 更新、2026-10-21 取得）から転記した。
 * 議決結果は同ページからリンクされた「議案の概要と審議結果」PDF（R8_3_COUNCIL_RESULTS_PDF）
 * の表記で、第11・12号（条例案）は「否決」、第13・14号（意見書）は「可決」。意見書の
 * 「可決」は ShinjukuDecision に無いため、R8-2 第9・10号と同じく「原案可決」に写す。
 * 第11・12号の全文PDFは公開されていない。第13・14号の全文は「決議・意見書（令和8年）」
 * ページ（R8_2_COUNCIL_RESOLUTIONS_URL と同じ file08_05_0004020210118_00006.html）のPDF。解説は P5-4 で4件とも作成し、主張台帳
 * （docs/verification/20261021_1241_claim-ledger-r8-3-giin.csv）で突合し、P5-6で本会議と
 * 福祉健康委員会の会議録を反映した。独立監査の最終判定PASSを受け、4件をレビュー済み（reviewCompleted: true）として登録した。
 * 第12号の環境建設委員会会議録は未公開で、全文・提出者全員の一覧等の限界は解説に開示する。
 */

/** 提出議案一覧ページ（会期・件名・全文PDF・概要PDFの出典） */
export const R8_3_SUBMISSIONS_URL =
  "https://www.city.shinjuku.lg.jp/kusei/kuseijoho01_001109_03.html";

/**
 * 議決結果ページ（区長提出議案の議決結果の出典）。最終更新日 2026-10-15。
 * 同意・諮問は提出議案一覧ページに載らず、このページにだけ載る。
 */
export const R8_3_DECISIONS_URL =
  "https://www.city.shinjuku.lg.jp/kusei/soumu01_002090_00018.html";

/** 「予算案（概要）」一般会計（補正第4号） */
const OVERVIEW_BUDGET_4 =
  "https://www.city.shinjuku.lg.jp/content/000464781.pdf";

/** 「予算案（概要）」一般会計（補正第5号）・介護保険（補正第2号）・後期高齢者医療（補正第1号） */
const OVERVIEW_BUDGET_5 =
  "https://www.city.shinjuku.lg.jp/content/000464782.pdf";

/** 「条例案等（概要）」令和8年第3回区議会定例会提出案件概要（第67〜80号議案を収録） */
const OVERVIEW_JOREI = "https://www.city.shinjuku.lg.jp/content/000464786.pdf";

/**
 * 議会公式ページ（議会事務局）の会期ページ。議員提出議案の識別名・件名の出典。
 * 区長提出議案の提出議案一覧ページには議員提出議案が載らないため、別に持つ。
 */
export const R8_3_COUNCIL_SESSION_URL =
  "https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00008.html";

/**
 * 議会公式の「議案の概要と審議結果」PDF（会期ページからリンク）。
 * 議員提出議案の概要・議決結果と、全案件の会派ごとの賛否の出典。
 */
export const R8_3_COUNCIL_RESULTS_PDF =
  "https://www.city.shinjuku.lg.jp/content/000468947.pdf";

/**
 * 案件の種別。
 * - `gian`: 第N号議案（区長提出議案）
 * - `nintei`: 認定第N号（決算の認定）
 * - `giin`: 議員提出議案第N号（議員が提出した条例案・意見書）
 * - `doui`: 同意第N号（人事案件の同意。議決結果ページにだけ載る）
 * - `shimon`: 諮問第N号（意見の聴取。議決結果ページにだけ載る）
 */
export type R8_3ItemType = "gian" | "nintei" | "giin" | "doui" | "shimon";

/**
 * 公式の議決結果の文言。決算は「認定」、同意は「同意」、諮問は「決定」で、
 * 議案の「原案可決」と混同しないこと
 */
export type R8_3Decision = ShinjukuDecision | "認定" | "同意" | "決定";

export interface R8_3SessionItem {
  /** 案件種別 */
  itemType: R8_3ItemType;
  /** 種別内での番号（議案番号 / 認定番号） */
  itemNumber: number;
  /** 公式ページ表記の識別名（例: 第63号議案 / 認定第1号） */
  officialLabel: string;
  /** 公式ページ表記の件名（原文どおり） */
  officialTitle: string;
  /**
   * 全文PDF URL（実ファイルを取得し、当該案件の全文であることを確認済み）。
   * 議員提出議案の条例案（第11・12号）は全文PDFが公開されていないため null。
   * 推測で他のPDFを入れないこと。
   */
  fullTextPdfUrl: string | null;
  /**
   * 当該案件を収録した概要PDF URL。
   * 決算認定（認定第1〜4号）は提出議案一覧ページに概要PDFが無い
   * （「決算書・実績報告は会計室のページ」への案内だけ）ため null。
   * 議員提出議案の条例案は「議案の概要と審議結果」PDFが概要の出典。
   * 意見書は全文PDFがあるため null。
   */
  overviewPdfUrl: string | null;
  /** 公式議決結果。議決結果が公開されていない案件は null */
  decision: R8_3Decision | null;
  /**
   * 議決結果の出典。既定は議決結果ページ（R8_3_DECISIONS_URL）。
   * 議決結果ページに載らない議員提出議案は「議案の概要と審議結果」PDF。
   */
  decisionSourceUrl?: string;
  /** 識別名・件名の出典ページ。既定は区長提出議案の提出議案一覧ページ */
  sourcePageUrl?: string;
  /** 委員会への付託を省略して本会議で議決した案件（会議録で確認） */
  committeeReferralOmitted?: boolean;
  /** 解説を公開表示してよいか。解説が未作成のあいだは false */
  hasPublishableContent: boolean;
  /** 公開レビュー（独立したファクトチェック）が済んだか。済むまでは false */
  reviewCompleted: boolean;
}

/**
 * 会期メタデータ（公式ページ記載: 「会期：9月16日～10月15日」）。
 *
 * R8-4の解説整備に伴い、R8-3を過去の会期へ切り替える。
 * 会期・議決結果・既存の解説と公開レビュー状態は保持する。
 */
export const R8_3_SESSION: CouncilSessionInsert = {
  name: "令和8年 第3回定例会",
  slug: "r8-3",
  council_url: R8_3_SUBMISSIONS_URL,
  start_date: "2026-09-16",
  end_date: "2026-10-15",
  is_active: false,
};

/**
 * 公式PDFのURLを組み立てる。
 * コンテンツIDは9桁ゼロ埋め（例: 000466336）であり、
 * 数値としてそのまま埋め込むと先頭のゼロが落ちて404になる。
 */
const officialPdfUrl = (contentId: string) =>
  `https://www.city.shinjuku.lg.jp/content/${contentId}.pdf`;

/**
 * 解説を作成・出典突合・公開レビューまで済ませた案件の共通値。
 * 議決結果（decision）は案件ごとに公式の議決結果ページから転記する。
 */
const REVIEWED_CONTENT = {
  hasPublishableContent: true,
  reviewCompleted: true,
} as const;

export const r8ThirdSessionItems: R8_3SessionItem[] = [
  {
    itemType: "gian",
    itemNumber: 63,
    officialLabel: "第63号議案",
    officialTitle: "令和8年度新宿区一般会計補正予算（第4号）",
    fullTextPdfUrl: officialPdfUrl("000466336"),
    overviewPdfUrl: OVERVIEW_BUDGET_4,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 64,
    officialLabel: "第64号議案",
    officialTitle: "令和8年度新宿区一般会計補正予算（第5号）",
    fullTextPdfUrl: officialPdfUrl("000466337"),
    overviewPdfUrl: OVERVIEW_BUDGET_5,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 65,
    officialLabel: "第65号議案",
    officialTitle: "令和8年度新宿区介護保険特別会計補正予算（第2号）",
    fullTextPdfUrl: officialPdfUrl("000466338"),
    overviewPdfUrl: OVERVIEW_BUDGET_5,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 66,
    officialLabel: "第66号議案",
    officialTitle: "令和8年度新宿区後期高齢者医療特別会計補正予算（第1号）",
    fullTextPdfUrl: officialPdfUrl("000466339"),
    overviewPdfUrl: OVERVIEW_BUDGET_5,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "nintei",
    itemNumber: 1,
    officialLabel: "認定第1号",
    officialTitle: "令和7年度新宿区一般会計歳入歳出決算",
    fullTextPdfUrl: officialPdfUrl("000466361"),
    overviewPdfUrl: null,
    decision: "認定",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "nintei",
    itemNumber: 2,
    officialLabel: "認定第2号",
    officialTitle: "令和7年度新宿区国民健康保険特別会計歳入歳出決算",
    fullTextPdfUrl: officialPdfUrl("000466362"),
    overviewPdfUrl: null,
    decision: "認定",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "nintei",
    itemNumber: 3,
    officialLabel: "認定第3号",
    officialTitle: "令和7年度新宿区介護保険特別会計歳入歳出決算",
    fullTextPdfUrl: officialPdfUrl("000466363"),
    overviewPdfUrl: null,
    decision: "認定",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "nintei",
    itemNumber: 4,
    officialLabel: "認定第4号",
    officialTitle: "令和7年度新宿区後期高齢者医療特別会計歳入歳出決算",
    fullTextPdfUrl: officialPdfUrl("000466364"),
    overviewPdfUrl: null,
    decision: "認定",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 67,
    officialLabel: "第67号議案",
    officialTitle: "新宿区公益保護のための通報に関する条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466368"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 68,
    officialLabel: "第68号議案",
    officialTitle: "新宿区立しんじゅく多文化共生プラザ条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466369"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 69,
    officialLabel: "第69号議案",
    officialTitle:
      "新宿区乳児等通園支援事業の実施に関する条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466370"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 70,
    officialLabel: "第70号議案",
    officialTitle:
      "新宿区家庭的保育事業等の設備及び運営に関する基準を定める条例及び新宿区乳児等通園支援事業の設備及び運営に関する基準を定める条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466371"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 71,
    officialLabel: "第71号議案",
    officialTitle: "新宿区景観まちづくり条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466374"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 72,
    officialLabel: "第72号議案",
    officialTitle:
      "新宿区立の小学校、中学校及び特別支援学校の非常勤の学校医、学校歯科医及び学校薬剤師の公務災害補償に関する条例の一部を改正する条例",
    fullTextPdfUrl: officialPdfUrl("000466375"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 73,
    officialLabel: "第73号議案",
    officialTitle:
      "ＥＳＣＯ事業による新宿区立防災センター外11施設照明ＬＥＤ化工事等委託契約",
    fullTextPdfUrl: officialPdfUrl("000466376"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 74,
    officialLabel: "第74号議案",
    officialTitle:
      "ＥＳＣＯ事業による新宿区四谷特別出張所外6施設照明ＬＥＤ化工事等委託契約",
    fullTextPdfUrl: officialPdfUrl("000466377"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 75,
    officialLabel: "第75号議案",
    officialTitle:
      "ＥＳＣＯ事業による新宿区大久保特別出張所外10施設照明ＬＥＤ化工事等委託契約",
    fullTextPdfUrl: officialPdfUrl("000466378"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 76,
    officialLabel: "第76号議案",
    // 提出議案一覧ページの表記は「第2)期」（原文どおり）。全文PDF・概要PDFの本文は
    // 「第Ⅱ期」。更新検知は一覧ページの表記と比べるため、ページ表記を採用している
    // （第61号議案の「第1期」と同じ扱い）。表示用に直す場合は出典を併記すること。
    officialTitle: "道路改良工事（江戸川橋通り第2)期）請負契約",
    fullTextPdfUrl: officialPdfUrl("000466379"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 77,
    officialLabel: "第77号議案",
    officialTitle:
      "イントラネットシステム及び情報システム統合基盤に係るマイクロソフト社ソフトウェアライセンスの買入れについて",
    fullTextPdfUrl: officialPdfUrl("000466380"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 78,
    officialLabel: "第78号議案",
    officialTitle: "権利の放棄について",
    fullTextPdfUrl: officialPdfUrl("000466381"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 79,
    officialLabel: "第79号議案",
    officialTitle: "損害賠償の額の決定について",
    fullTextPdfUrl: officialPdfUrl("000466382"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  {
    itemType: "gian",
    itemNumber: 80,
    officialLabel: "第80号議案",
    officialTitle: "訴えの提起について",
    fullTextPdfUrl: officialPdfUrl("000466383"),
    overviewPdfUrl: OVERVIEW_JOREI,
    decision: "原案可決",
    ...REVIEWED_CONTENT,
  },
  // 同意・諮問。提出議案一覧ページに載らず、議決結果ページ（R8_3_DECISIONS_URL）にだけ
  // 載る。識別名・件名・議決結果は同ページの表記どおり。全文PDF・概要PDFは確認できて
  // いないため null（推測で入れない）。解説は作成しないので coming_soon。
  {
    itemType: "doui",
    itemNumber: 1,
    officialLabel: "同意第1号",
    officialTitle: "新宿区教育委員会委員任命の同意について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    decision: "同意",
    sourcePageUrl: R8_3_DECISIONS_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: false,
    reviewCompleted: false,
  },
  {
    itemType: "shimon",
    itemNumber: 1,
    officialLabel: "諮問第1号",
    officialTitle: "人権擁護委員候補者の推薦に関する意見の聴取について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    decision: "決定",
    sourcePageUrl: R8_3_DECISIONS_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: false,
    reviewCompleted: false,
  },
  {
    itemType: "shimon",
    itemNumber: 2,
    officialLabel: "諮問第2号",
    officialTitle: "人権擁護委員候補者の推薦に関する意見の聴取について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    decision: "決定",
    sourcePageUrl: R8_3_DECISIONS_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: false,
    reviewCompleted: false,
  },
  {
    itemType: "shimon",
    itemNumber: 3,
    officialLabel: "諮問第3号",
    officialTitle: "人権擁護委員候補者の推薦に関する意見の聴取について",
    fullTextPdfUrl: null,
    overviewPdfUrl: null,
    decision: "決定",
    sourcePageUrl: R8_3_DECISIONS_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: false,
    reviewCompleted: false,
  },
  // 議員提出議案。識別名・件名は議会公式の会期ページ（2026-10-21 取得）の記載どおり。
  // 議決結果は「議案の概要と審議結果」PDF。解説は作成済みだが公開レビューは未了。
  {
    itemType: "giin",
    itemNumber: 11,
    officialLabel: "議員提出議案第11号",
    officialTitle: "新宿区シルバーパス購入費助成金交付条例",
    fullTextPdfUrl: null,
    overviewPdfUrl: R8_3_COUNCIL_RESULTS_PDF,
    decision: "否決",
    decisionSourceUrl: R8_3_COUNCIL_RESULTS_PDF,
    sourcePageUrl: R8_3_COUNCIL_SESSION_URL,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 12,
    officialLabel: "議員提出議案第12号",
    officialTitle: "新宿区安心居住支援家賃の助成に関する条例",
    fullTextPdfUrl: null,
    overviewPdfUrl: R8_3_COUNCIL_RESULTS_PDF,
    decision: "否決",
    decisionSourceUrl: R8_3_COUNCIL_RESULTS_PDF,
    sourcePageUrl: R8_3_COUNCIL_SESSION_URL,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  // 意見書。全文PDFは「決議・意見書（令和8年）」ページに掲載。識別名（議員提出議案第N号）は
  // 会期ページにしか載らないため、出典ページは会期ページにする。
  {
    itemType: "giin",
    itemNumber: 13,
    officialLabel: "議員提出議案第13号",
    officialTitle:
      "「防災庁」発足を見据えた地方自治体との連携強化および防災体制の抜本的強化を求める意見書",
    fullTextPdfUrl: officialPdfUrl("000468813"),
    overviewPdfUrl: null,
    decision: "原案可決",
    decisionSourceUrl: R8_3_COUNCIL_RESULTS_PDF,
    sourcePageUrl: R8_3_COUNCIL_SESSION_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
  {
    itemType: "giin",
    itemNumber: 14,
    officialLabel: "議員提出議案第14号",
    officialTitle: "固定資産税及び都市計画税の軽減措置の継続を求める意見書",
    fullTextPdfUrl: officialPdfUrl("000468814"),
    overviewPdfUrl: null,
    decision: "原案可決",
    decisionSourceUrl: R8_3_COUNCIL_RESULTS_PDF,
    sourcePageUrl: R8_3_COUNCIL_SESSION_URL,
    committeeReferralOmitted: true,
    hasPublishableContent: true,
    reviewCompleted: true,
  },
];

/** 識別子の名前空間（自治体-西暦-会期）。r8-2 の `shinjuku-2026-r2` と揃える */
export const R8_3_KEY_NAMESPACE = "shinjuku-2026-r3";

/** 案件の安定識別子（slug）。件名ではなく種別と番号で一意にする */
export function buildR8_3ItemKey(item: {
  itemType: R8_3ItemType;
  itemNumber: number;
}): string {
  return `${R8_3_KEY_NAMESPACE}-${item.itemType}-${item.itemNumber}`;
}

/** 第N号議案の安定識別子 */
export function r8_3GianKey(itemNumber: number): string {
  return buildR8_3ItemKey({ itemType: "gian", itemNumber });
}

/** 認定第N号の安定識別子 */
export function r8_3NinteiKey(itemNumber: number): string {
  return buildR8_3ItemKey({ itemType: "nintei", itemNumber });
}

/** 同意第N号の安定識別子 */
export function r8_3DouiKey(itemNumber: number): string {
  return buildR8_3ItemKey({ itemType: "doui", itemNumber });
}

/** 諮問第N号の安定識別子 */
export function r8_3ShimonKey(itemNumber: number): string {
  return buildR8_3ItemKey({ itemType: "shimon", itemNumber });
}

/** 議員提出議案第N号の安定識別子 */
export function r8_3GiinKey(itemNumber: number): string {
  return buildR8_3ItemKey({ itemType: "giin", itemNumber });
}

/**
 * 公式の議決結果を bills.status / status_note に変換する。
 *
 * 諮問の「決定」は bill_status_enum に対応する値が無く、公式ページも「決定」としか
 * 書いていない。裁定に従い粗い完了状態は `reported` とし、公式用語は
 * 「本会議で決定」に保持する。共有ラベルはこの組を「決定」と表示する。
 * 「可決」など、一次資料にない意味は補わない。
 */
export function toR8_3BillResult(
  decision: R8_3Decision | null,
  options: { committeeReferralOmitted?: boolean } = {}
): {
  status: NonNullable<BillInsert["status"]>;
  statusNote: string | null;
} {
  const prefix = options.committeeReferralOmitted
    ? COMMITTEE_REFERRAL_OMITTED_NOTE
    : "";
  switch (decision) {
    case null:
      return { status: "submitted", statusNote: null };
    case "認定":
      return { status: "approved", statusNote: `${prefix}本会議で認定` };
    case "同意":
      return { status: "approved", statusNote: `${prefix}本会議で同意` };
    case "決定":
      return { status: "reported", statusNote: `${prefix}本会議で決定` };
    default:
      return toBillStatus(decision, options);
  }
}

/** インベントリ1件を bills テーブルの Insert に変換する */
export function toR8_3BillInsert(item: R8_3SessionItem): BillInsert {
  const result = toR8_3BillResult(item.decision, {
    committeeReferralOmitted: item.committeeReferralOmitted,
  });

  return {
    name: item.officialTitle,
    bill_number: item.officialLabel,
    slug: buildR8_3ItemKey(item),
    status: result.status,
    status_note: result.statusNote,
    publish_status: item.hasPublishableContent ? "published" : "coming_soon",
    // R8-2 は会期末日を掲載日時にしているが、会期中に公開する R8-3 の掲載日時の方針は
    // 決めていない。公開一覧は会期で絞り込み、会期をまたぐサイトマップは updated_at を
    // 使うため、null でも並びと表示には影響しない（詳細ページの publishedTime だけが出ない）。
    published_at: null,
    is_featured: false,
    is_review_completed: item.reviewCompleted,
    thumbnail_url: null,
    pdf_url: item.fullTextPdfUrl,
    overview_pdf_url: item.overviewPdfUrl,
    source_page_url: item.sourcePageUrl ?? R8_3_SUBMISSIONS_URL,
    decision_source_url:
      item.decisionSourceUrl ??
      (item.decision === null ? null : R8_3_DECISIONS_URL),
  };
}

/** インベントリ全件を bills テーブルの Insert 配列に変換する */
export function toR8_3BillInserts(
  items: R8_3SessionItem[] = r8ThirdSessionItems
): BillInsert[] {
  return items.map(toR8_3BillInsert);
}

/** 提出議案一覧ページに載っている識別名（第63〜80号議案の18件 + 認定第1〜4号 = 22件） */
export const R8_3_OFFICIAL_LABELS: string[] = [
  ...Array.from({ length: 18 }, (_, i) => `第${63 + i}号議案`),
  ...Array.from({ length: 4 }, (_, i) => `認定第${1 + i}号`),
];

/**
 * 議決結果ページにだけ載る識別名（同意第1号・諮問第1〜3号の4件）。
 * 提出議案一覧ページとの比較（更新検知）からは外す。
 */
export const R8_3_DECISIONS_ONLY_LABELS: string[] = [
  "同意第1号",
  ...Array.from({ length: 3 }, (_, i) => `諮問第${1 + i}号`),
];

/** 議会公式の会期ページに載っている議員提出議案の識別名（条例案2件・意見書2件の4件） */
export const R8_3_COUNCILOR_BILL_LABELS: string[] = Array.from(
  { length: 4 },
  (_, i) => `議員提出議案第${11 + i}号`
);

/** 会期の全案件の識別名（区長提出22件 + 同意・諮問4件 + 議員提出4件 = 30件） */
export const R8_3_ALL_LABELS: string[] = [
  ...R8_3_OFFICIAL_LABELS,
  ...R8_3_DECISIONS_ONLY_LABELS,
  ...R8_3_COUNCILOR_BILL_LABELS,
];
