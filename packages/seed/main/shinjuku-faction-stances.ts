import type { Database } from "@mirai-gikai/supabase";
import {
  r8_1GianKey,
  r8_1GiinKey,
  r8_1ShoninKey,
} from "./shinjuku-r8-1-inventory";
import { giinKey, gianKey, shoninKey } from "./shinjuku-r8-2-inventory";
import {
  r8_3GianKey,
  r8_3GiinKey,
  r8_3NinteiKey,
} from "./shinjuku-r8-3-inventory";

export { FACTION_STANCE_SOURCES } from "@mirai-gikai/shared/bills/faction-stance-sources";

// 新宿区議会 会派ごとの賛否（令和8年第2回定例会）
//
// 出典: 新宿区議会「議案の概要と審議結果（賛成…○、反対…×）」（令和8年第2回定例会）
//   https://www.city.shinjuku.lg.jp/content/000459252.pdf
//   （掲載ページ: https://www.city.shinjuku.lg.jp/kusei/file08_05_0003820210204_00014.html）
//   同じ表は新宿区議会だより No.322（令和8年7月25日発行）2面にも載っており、
//   27行すべての議案名・○×が一致することを確認した（2026-09-25）。
//
// 会議録は起立採決を「起立多数」とだけ記録し、誰が起立したかを残さない。
// そのため賛否の出典はこの表とし、会議録の討論は照合にだけ使う
// （docs/20260925_1330_会派賛否データ投入計画.md §7）。
//
// 表の列は採決時点の8会派。DB の会派は令和8年11月9日時点で現存9会派と
// 非アクティブのアップデート新宿を保持する。採決時からの主な違いは次のとおり。
// - 「現役世代に優しい新宿・減税の会」は令和8年11月1日付けで名称変更し、
//   現在の genekisedai に alternative_names で対応する。
// - 「新宿区議会立憲フォーラム」は令和8年11月1日結成のため、賛否の行を作らない。
// - 「れいわ新選組 新宿」は令和8年8月7日付けで「いのちの党 新宿」に名称変更した。
// - 「アップデート新宿」は定例会の後（7月1日）に結成されたため、賛否の行を作らない。
//
// 賛否は会派の態度。所属議員の個別の投票はこの資料からはわからない。

type StanceType = Database["public"]["Enums"]["stance_type_enum"];

/**
 * 表の賛否の列。左から表の並び順。
 * nameAtVote は表の欄外にある「会派略称」の正式名称で、採決時の会派名として保存する。
 * DB の会派とは、nameAtVote が display_name か alternative_names に一致するもので対応させる。
 */
export const R8_2_VOTE_COLUMNS = [
  { heading: "自参ク", nameAtVote: "自民・参政クラブ" },
  { heading: "公明", nameAtVote: "新宿区議会公明党" },
  { heading: "共産", nameAtVote: "日本共産党新宿区議会議員団" },
  { heading: "新宿会", nameAtVote: "新宿未来の会" },
  { heading: "民無ク", nameAtVote: "立憲民主党・無所属クラブ" },
  { heading: "維新", nameAtVote: "日本維新の会・新宿区議団" },
  { heading: "現役", nameAtVote: "現役世代に優しい新宿・減税の会" },
  { heading: "れいわ", nameAtVote: "れいわ新選組 新宿" },
] as const;

export type SeedBillVotes = {
  /** 議案の安定識別子（bills.slug） */
  billKey: string;
  /** 表の議案名（照合用） */
  titleInSource: string;
  /** R8_2_VOTE_COLUMNS の順に ○（賛成）/ ×（反対）を並べたもの */
  marks: string;
  /** 記号に添えられた原資料の注記（DBには投入しない）。 */
  notes?: Partial<Record<string, string>>;
  /** 結合された件名セルは概要の施設名・指定先で一意に識別する。 */
  identifyBy?: readonly string[];
  result?: string;
};

// 表の全27件。並びは表のとおり（区長提出議案23件のあとに議員提出議案4件で、
// インベントリの並びと同じ）。

// 新宿区議会 会派ごとの賛否（令和8年第1回定例会）
//
// 出典: 新宿区議会「議案の概要と審議結果（賛成…○、反対…×）」（令和8年第1回定例会）
//   https://www.city.shinjuku.lg.jp/content/000452334.pdf
//   （会期: 令和8年2月17日〜3月24日、全48件）
//
// 表の列は採決時点の8会派で、第2回定例会（R8_2_VOTE_COLUMNS）と完全に同一。
// 第41号議案「新宿区国民健康保険条例の一部を改正する条例」の立憲民主党・無所属クラブ欄に
// 「1人反対」の注記があるが、会派としての態度は賛成（○）。個別の投票は解説本文（わからないこと）に記載。
export const R8_1_VOTE_COLUMNS = R8_2_VOTE_COLUMNS;

// 表の全48件。並びは「議案の概要と審議結果」PDFの表のとおり。
export const r8_1BillVotes: SeedBillVotes[] = [
  {
    billKey: r8_1ShoninKey(1),
    titleInSource: "専決処分の承認について",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(1),
    titleInSource: "令和8年度新宿区一般会計予算",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(37),
    titleInSource: "令和8年度新宿区一般会計補正予算（第1号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(2),
    titleInSource: "令和8年度新宿区国民健康保険特別会計予算",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(38),
    titleInSource: "令和8年度新宿区国民健康保険特別会計補正予算（第1号）",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(3),
    titleInSource: "令和8年度新宿区介護保険特別会計予算",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(39),
    titleInSource: "令和8年度新宿区介護保険特別会計補正予算（第1号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(4),
    titleInSource: "令和8年度新宿区後期高齢者医療特別会計予算",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(5),
    titleInSource: "令和7年度新宿区一般会計補正予算（第12号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(6),
    titleInSource: "令和7年度新宿区一般会計補正予算（第13号）",
    marks: "○○×○○○○○",
  },
  {
    billKey: r8_1GianKey(40),
    titleInSource: "令和7年度新宿区一般会計補正予算（第14号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(7),
    titleInSource: "令和7年度新宿区国民健康保険特別会計補正予算（第3号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(8),
    titleInSource: "令和7年度新宿区介護保険特別会計補正予算（第3号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(9),
    titleInSource: "令和7年度新宿区後期高齢者医療特別会計補正予算（第3号）",
    marks: "○○×○○○○○",
  },
  {
    billKey: r8_1GianKey(10),
    titleInSource: "新宿区行政手続条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(11),
    titleInSource: "新宿区職員定数条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(12),
    titleInSource: "新宿区職員の特殊勤務手当に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(13),
    titleInSource: "公益的法人等への新宿区職員の派遣等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(14),
    titleInSource: "新宿区職員の給与に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(15),
    titleInSource: "新宿区住民基本台帳制度の適正な運用に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(16),
    titleInSource: "新宿区立産業振興施設条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(17),
    titleInSource: "新宿区介護保険条例の一部を改正する条例",
    marks: "○○×○○○○○",
  },
  {
    billKey: r8_1GianKey(18),
    titleInSource: "新宿区子ども・子育て支援法に基づく過料に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(19),
    titleInSource: "新宿区特定教育・保育施設及び特定地域型保育事業の運営に関する基準を定める条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(20),
    titleInSource: "新宿区特定乳児等通園支援事業の運営に関する基準を定める条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(21),
    titleInSource: "新宿区乳児等通園支援事業の実施に関する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(22),
    titleInSource: "新宿区後期高齢者医療に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(23),
    titleInSource: "新宿区保健事業の利用に係る使用料等を定める条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(24),
    titleInSource: "新宿区保健衛生事務手数料条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(25),
    titleInSource: "新宿区自転車等の適正利用の推進及び自転車等駐輪場の整備に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(26),
    titleInSource: "新宿区リサイクル及び一般廃棄物の処理に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(27),
    titleInSource: "新宿区環境土木・都市計画事務手数料条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(28),
    titleInSource: "新宿区中高層階住環境保全地区の区域内における建築物の制限に関する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(29),
    titleInSource: "新宿区ワンルームマンション等の建築及び管理に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(30),
    titleInSource: "新宿区中高層建築物の建築に係る紛争の予防と調整に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(31),
    titleInSource: "新宿区大規模マンション及び開発事業に係る市街地環境の整備に関する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(32),
    titleInSource: "新宿区公共料金支払基金条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(33),
    titleInSource: "新宿区幼稚園教育職員の給与に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(34),
    titleInSource: "新宿区立の小学校、中学校及び特別支援学校の非常勤の学校医、学校歯科医及び学校薬剤師の公務災害補償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(35),
    titleInSource: "新宿区選挙長等の報酬及び費用弁償等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GianKey(41),
    notes: { "民無ク": "1人反対" },
    titleInSource: "新宿区国民健康保険条例の一部を改正する条例",
    marks: "○○×○○○○×",
  },
  {
    billKey: r8_1GianKey(36),
    titleInSource: "東京都後期高齢者医療広域連合規約の一部を変更する規約について",
    marks: "○○○○○○○○",
  },
  {
    billKey: r8_1GiinKey(1),
    titleInSource: "新宿区介護・福祉人材緊急確保・定着奨励金の支給に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: r8_1GiinKey(2),
    titleInSource: "新宿区保健事業の利用に係る使用料等を定める条例を廃止する条例",
    marks: "××○××××○",
  },
  {
    billKey: r8_1GiinKey(3),
    titleInSource: "新宿区安心居住支援家賃の助成に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: r8_1GiinKey(4),
    titleInSource: "新宿区立学校における学用品の給付に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: r8_1GiinKey(5),
    titleInSource: "新宿区立学校における修学旅行費の無償化に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: r8_1GiinKey(6),
    titleInSource: "住民の居住環境保護と適正な民泊運営の実現に向けた制度見直しに関する意見書",
    marks: "○○○○○○○○",
  },
];

export const r8_2BillVotes: SeedBillVotes[] = [
  {
    billKey: shoninKey(2),
    titleInSource: "専決処分の承認について（第2号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: shoninKey(3),
    titleInSource: "専決処分の承認について（第３号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(42),
    titleInSource: "令和8年度新宿区一般会計補正予算（第2号）",
    marks: "○○○○○○×○",
  },
  {
    billKey: gianKey(43),
    titleInSource: "令和8年度新宿区一般会計補正予算（第3号）",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(44),
    titleInSource: "新宿区総合計画の議決に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(45),
    titleInSource:
      "新宿区における個人番号の利用及び特定個人情報の提供に関する条例の一部を改正する条例",
    marks: "○○○○○○○×",
  },
  {
    billKey: gianKey(46),
    titleInSource:
      "新宿区職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(47),
    titleInSource: "新宿区特別区税条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(48),
    titleInSource:
      "災害に際し応急措置の業務等に従事した者の損害補償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(49),
    titleInSource: "新宿区印鑑条例等の一部を改正する条例",
    marks: "○○○○○○○×",
  },
  {
    billKey: gianKey(50),
    titleInSource:
      "新宿区家庭的保育事業等の設備及び運営に関する基準を定める条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(51),
    titleInSource:
      "新宿区特定教育・保育施設及び特定地域型保育事業の運営に関する基準を定める条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(52),
    titleInSource:
      "新宿区保健事業の利用に係る使用料等を定める条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(53),
    titleInSource:
      "新宿区空き缶等の散乱及び路上喫煙による被害の防止に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(54),
    titleInSource:
      "新宿区地区計画の区域内における建築物の制限に関する条例の一部を改正する条例",
    marks: "○○×○○○○○",
  },
  {
    billKey: gianKey(55),
    titleInSource:
      "新宿区幼稚園教育職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(56),
    titleInSource:
      "新宿区立の小学校、中学校及び特別支援学校の非常勤の学校医、学校歯科医及び学校薬剤師の公務災害補償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(57),
    titleInSource: "落合中央公園野球場人工芝等改修工事請負契約",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(58),
    titleInSource: "新宿コズミックセンタープラネタリウム設備改修工事等委託契約",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(59),
    titleInSource: "災害用備蓄物資の買入れについて",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(60),
    titleInSource: "区設掲示板用マグネット画板等の買入れについて",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(61),
    // 表はローマ数字「第Ⅰ期」。DB は提出議案一覧ページの「第1期」
    titleInSource: "道路改良工事（江戸川橋通り第Ⅰ期）（その2）請負契約",
    marks: "○○○○○○○○",
  },
  {
    billKey: gianKey(62),
    titleInSource:
      "新宿区立角筈区民ホール天井改修その他工事請負契約の変更について",
    marks: "○○○○○○○○",
  },
  {
    billKey: giinKey(7),
    titleInSource: "新宿区立学校における学用品の給付に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: giinKey(8),
    titleInSource: "新宿区立学校における修学旅行費の無償化に関する条例",
    marks: "××○××××○",
  },
  {
    billKey: giinKey(9),
    titleInSource: "ドナーミルクの利用拡大を求める意見書",
    marks: "○○○○○○○○",
  },
  {
    billKey: giinKey(10),
    titleInSource: "「不合理な税制改正」に反対する意見書",
    marks: "○○○○○○○○",
  },
];

// 新宿区議会 会派ごとの賛否（令和8年第3回定例会）
//
// 出典: 新宿区議会「議案の概要と審議結果（賛成…○、反対…×）」（令和8年第3回定例会）
//   https://www.city.shinjuku.lg.jp/content/000468947.pdf
//   （sha256 b6030ed23338eca4b037b4461f80e6b5834b0d927cd0fd8ea1b525b58e45e5ad、2026-11-02 差し替え版・2026-11-04 取得。区長提出22件と議員提出4件の賛否の出典）
//   （掲載ページ: https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00008.html）
//
// 表の列は採決時点の9会派。第2回定例会の8列に「アップデート新宿」（令和8年7月1日結成）が
// 加わり、「れいわ新選組 新宿」は「いのちの党 新宿」（略称「いのち」）になった。
// nameAtVote は採決時点の名称。現在の会派とは display_name または alternative_names で対応する。
export const R8_3_VOTE_COLUMNS = [
  { heading: "自参ク", nameAtVote: "自民・参政クラブ" },
  { heading: "公明", nameAtVote: "新宿区議会公明党" },
  { heading: "共産", nameAtVote: "日本共産党新宿区議会議員団" },
  { heading: "新宿会", nameAtVote: "新宿未来の会" },
  { heading: "民無ク", nameAtVote: "立憲民主党・無所属クラブ" },
  { heading: "維新", nameAtVote: "日本維新の会・新宿区議団" },
  { heading: "現役", nameAtVote: "現役世代に優しい新宿・減税の会" },
  { heading: "いのち", nameAtVote: "いのちの党 新宿" },
  { heading: "アプデ", nameAtVote: "アップデート新宿" },
] as const;

// 表は28行（区長提出議案22件、同意1件、諮問3件を1行、議員提出議案4件）。
// 区長提出22件と議員提出4件を表順に保持する。同意・諮問の2行だけを除外する。
export const r8_3BillVotes: SeedBillVotes[] = [
  {
    billKey: r8_3GianKey(63),
    titleInSource: "令和8年度新宿区一般会計補正予算（第4号）",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(64),
    titleInSource: "令和8年度新宿区一般会計補正予算（第5号）",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(65),
    titleInSource: "令和8年度新宿区介護保険特別会計補正予算（第2号）",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(66),
    titleInSource: "令和8年度新宿区後期高齢者医療特別会計補正予算（第1号）",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3NinteiKey(1),
    titleInSource: "令和7年度新宿区一般会計歳入歳出決算",
    marks: "○○×○○○○×○",
  },
  {
    billKey: r8_3NinteiKey(2),
    titleInSource: "令和7年度新宿区国民健康保険特別会計歳入歳出決算",
    marks: "○○×○○○○×○",
  },
  {
    billKey: r8_3NinteiKey(3),
    titleInSource: "令和7年度新宿区介護保険特別会計歳入歳出決算",
    marks: "○○×○○○○×○",
  },
  {
    billKey: r8_3NinteiKey(4),
    titleInSource: "令和7年度新宿区後期高齢者医療特別会計歳入歳出決算",
    marks: "○○×○○○○×○",
  },
  {
    billKey: r8_3GianKey(67),
    titleInSource: "新宿区公益保護のための通報に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(68),
    titleInSource: "新宿区立しんじゅく多文化共生プラザ条例の一部を改正する条例",
    marks: "○○×○○○○×○",
  },
  {
    billKey: r8_3GianKey(69),
    titleInSource:
      "新宿区乳児等通園支援事業の実施に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(70),
    titleInSource:
      "新宿区家庭的保育事業等の設備及び運営に関する基準を定める条例及び新宿区乳児等通園支援事業の設備及び運営に関する基準を定める条例の一部を改正する条例",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(71),
    titleInSource: "新宿区景観まちづくり条例の一部を改正する条例",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(72),
    titleInSource:
      "新宿区立の小学校、中学校及び特別支援学校の非常勤の学校医、学校歯科医及び学校薬剤師の公務災害補償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(73),
    titleInSource:
      "ＥＳＣＯ事業による新宿区立防災センター外11施設照明ＬＥＤ化工事等委託契約",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(74),
    titleInSource:
      "ＥＳＣＯ事業による新宿区四谷特別出張所外6施設照明ＬＥＤ化工事等委託契約",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(75),
    titleInSource:
      "ＥＳＣＯ事業による新宿区大久保特別出張所外10施設照明ＬＥＤ化工事等委託契約",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(76),
    titleInSource: "道路改良工事（江戸川橋通り第Ⅱ期）請負契約",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(77),
    titleInSource:
      "イントラネットシステム及び情報システム統合基盤に係るマイクロソフト社ソフトウェアライセンスの買入れについて",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(78),
    titleInSource: "権利の放棄について",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(79),
    titleInSource: "損害賠償の額の決定について",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GianKey(80),
    titleInSource: "訴えの提起について",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GiinKey(11),
    titleInSource: "新宿区シルバーパス購入費助成金交付条例",
    marks: "××○××××○×",
  },
  {
    billKey: r8_3GiinKey(12),
    titleInSource: "新宿区安心居住支援家賃の助成に関する条例",
    marks: "××○××××○×",
  },
  {
    billKey: r8_3GiinKey(13),
    titleInSource:
      "「防災庁」発足を見据えた地方自治体との連携強化および防災体制の抜本的強化を求める意見書",
    marks: "○○○○○○○○○",
  },
  {
    billKey: r8_3GiinKey(14),
    titleInSource: "固定資産税及び都市計画税の軽減措置の継続を求める意見書",
    marks: "○○○○○○○○○",
  },
];

const MARK_TO_STANCE: Record<string, StanceType> = {
  "○": "for",
  "×": "against",
};

/** 本番インポーターに渡す1行。議案は slug、会派は name の自然キーで表す */
export type FactionStanceImportRow = {
  bill_slug: string;
  faction_name: string;
  type: StanceType;
  faction_name_at_vote: string;
};

type FactionRef = {
  name: string;
  display_name: string;
  alternative_names?: string[] | null;
};

/**
 * 採決時の会派名から DB の会派を1つに決める。
 * 一致しない・複数に一致する場合は推測せず例外にする（計画 §3 ルール1）。
 */
export function resolveFactionAtVote(
  nameAtVote: string,
  factions: FactionRef[]
): FactionRef {
  const matched = factions.filter(
    (f) =>
      f.display_name === nameAtVote ||
      (f.alternative_names ?? []).includes(nameAtVote)
  );
  if (matched.length !== 1) {
    throw new Error(
      `採決時の会派名「${nameAtVote}」に対応する会派が${matched.length}件あります（1件でなければなりません）`
    );
  }
  return matched[0];
}

/**
 * ○/× の並びを賛否に変換する。列数が合わない・○×以外の記号がある場合は
 * 推測で埋めず例外にする（計画 §3 ルール2）。
 */
export function parseVoteMarks(
  marks: string,
  columnCount: number
): StanceType[] {
  const chars = [...marks];
  if (chars.length !== columnCount) {
    throw new Error(
      `賛否の記号が${chars.length}個あります（${columnCount}個でなければなりません）: ${marks}`
    );
  }
  return chars.map((char) => {
    const stance = MARK_TO_STANCE[char];
    if (!stance) {
      throw new Error(`賛否の記号「${char}」は変換できません: ${marks}`);
    }
    return stance;
  });
}

export function toFactionStanceImportRows(
  billVotes: SeedBillVotes[],
  factions: FactionRef[],
  columns: readonly { nameAtVote: string }[] = R8_2_VOTE_COLUMNS
): FactionStanceImportRow[] {
  const columnFactions = columns.map((column) =>
    resolveFactionAtVote(column.nameAtVote, factions)
  );
  // 2列が同じ会派に当たると（議案・会派）が重複し、dry-run は通っても
  // RPC の upsert が失敗する。会派の合流などで起こりうるので先に止める
  const names = columnFactions.map((faction) => faction.name);
  if (new Set(names).size !== names.length) {
    throw new Error(
      `複数の列が同じ会派に対応しています: ${names.join(", ")}`
    );
  }
  return billVotes.flatMap((bill) =>
    parseVoteMarks(bill.marks, columns.length).map((type, i) => ({
      bill_slug: bill.billKey,
      faction_name: columnFactions[i].name,
      type,
      faction_name_at_vote: columns[i].nameAtVote,
    }))
  );
}

/** extract-faction-stances.py が出す「議案の概要と審議結果」の表 */
export type ExtractedStanceTable = {
  headings: string[];
  rows: { title: string; marks: string; result: string; notes?: Partial<Record<string, string>>; overview?: string }[];
};

/** 同意1件と諮問第1〜3号（結合1行）は解説未作成のため除外する。 */
export const R8_3_UNSEEDED_ROWS = {
  titles: [
    "新宿区教育委員会委員任命の同意について",
    "人権擁護委員候補者の推薦に関する意見の聴取について",
  ],
  tableRows: 28,
};

/**
 * 表のうち seed に入れない行を件名で除く（令和8年第3回定例会は表の一部だけを入れるため）。
 * 表の行数の違い、除外リストにあるのに表に無い件名、除いたあとの行数と seed の件数の違いを
 * problems に返す。残った行の並びと中身は compareStanceTable で確かめる。
 */
export function dropUnseededRows(
  table: ExtractedStanceTable,
  unseeded: { titles: readonly string[]; tableRows: number },
  seededCount: number
): { table: ExtractedStanceTable; problems: string[] } {
  const problems: string[] = [];
  if (table.rows.length !== unseeded.tableRows) {
    problems.push(
      `PDFの表が${table.rows.length}行ある（${unseeded.tableRows}行のはず）`
    );
  }
  const excluded = new Set(unseeded.titles);
  const rows = table.rows.filter((row) => !excluded.has(row.title));
  const present = new Set(table.rows.map((row) => row.title));
  problems.push(
    ...unseeded.titles
      .filter((title) => !present.has(title))
      .map((title) => `除外リストの件名がPDFに無い: ${title}`)
  );
  if (rows.length !== seededCount) {
    problems.push(
      `除いたあとのPDFの行が${rows.length}行ある（seed は${seededCount}件）:\n${rows.map((row) => `  ${row.title}`).join("\n")}`
    );
  }
  return { table: { ...table, rows }, problems };
}

/**
 * PDFから読んだ表と seed を1行ずつ比べ、食い違いを文章で返す（無ければ空配列）。
 * 件名を持つ行は位置・件名を照合する。R8-4の結合件名行は固定した施設・指定先で一意に照合する。
 */
export function compareStanceTable(
  table: ExtractedStanceTable,
  billVotes: SeedBillVotes[],
  columns: readonly { heading: string }[] = R8_2_VOTE_COLUMNS
): string[] {
  const problems: string[] = [];
  const headings = columns.map((column) => column.heading);
  if (table.headings.join(",") !== headings.join(",")) {
    problems.push(
      `列見出しが違う: PDF=${table.headings.join(",")} seed=${headings.join(",")}`
    );
  }
  billVotes.forEach((bill, i) => {
    const frozen = R8_4_FACILITY_IDENTITIES[bill.billKey];
    if (frozen && JSON.stringify(bill.identifyBy) !== JSON.stringify(frozen)) {
      problems.push(`${bill.billKey}: 施設・指定先の固定識別子が違う`);
    }
    const matches = bill.identifyBy
      ? table.rows.filter((row) => bill.identifyBy?.every((part) => row.overview?.normalize("NFKC").includes(part.normalize("NFKC"))))
      : [table.rows[i]].filter(Boolean);
    if (matches.length !== 1) {
      problems.push(`${bill.billKey}: PDFの一致行が${matches.length}件（1件のはず）`);
      return;
    }
    const row = matches[0];
    if (!bill.identifyBy && row.title !== bill.titleInSource) {
      problems.push(
        `${bill.billKey}: 議案名が違う\n  PDF : ${row.title}\n  seed: ${bill.titleInSource}`
      );
    }
    if (row.marks !== bill.marks) {
      problems.push(
        `${bill.billKey}: 賛否が違う PDF=${row.marks} seed=${bill.marks}（${row.title}）`
      );
    }
    const notes = (value: Partial<Record<string, string>> = {}) =>
      JSON.stringify(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
    if (notes(row.notes) !== notes(bill.notes)) {
      problems.push(`${bill.billKey}: 注記が違う PDF=${notes(row.notes)} seed=${notes(bill.notes)}`);
    }
    if (bill.result && row.result !== bill.result) {
      problems.push(`${bill.billKey}: 議決結果が違う PDF=${row.result} seed=${bill.result}`);
    }
  });
  return problems;
}

// 2026-12-21保存の000473494.pdf。表の順・注記を保持する。
export const R8_4_VOTE_COLUMNS = [
  {
    heading: "自参ク",
    nameAtVote: "自民・参政クラブ",
  },
  {
    heading: "公明",
    nameAtVote: "新宿区議会公明党",
  },
  {
    heading: "共産",
    nameAtVote: "日本共産党新宿区議会議員団",
  },
  {
    heading: "新宿会",
    nameAtVote: "新宿未来の会",
  },
  {
    heading: "民無ク",
    nameAtVote: "立憲民主党・無所属クラブ",
  },
  {
    heading: "維新",
    nameAtVote: "日本維新の会・新宿区議団",
  },
  {
    heading: "現役",
    nameAtVote: "現役世代に優しい新宿",
  },
  {
    heading: "いのち",
    nameAtVote: "いのちの党 新宿",
  },
  {
    heading: "新立憲",
    nameAtVote: "新宿区議会立憲フォーラム",
  },
] as const;

export const R8_4_FACILITY_IDENTITIES: Readonly<
  Record<string, readonly string[]>
> = {
  "shinjuku-2026-r4-gian-86": [
    "新宿ＮＰＯ協働推進センター",
    "街活性室・クリアソン新宿共同事業体",
  ],
  "shinjuku-2026-r4-gian-87": [
    "四谷地域センター",
    "四谷地域センター運営委員会",
  ],
  "shinjuku-2026-r4-gian-88": [
    "牛込簞笥地域センター",
    "牛込簞笥地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-89": [
    "榎町地域センター",
    "榎町地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-90": [
    "若松地域センター",
    "若松地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-91": [
    "大久保地域センター",
    "大久保地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-92": [
    "戸塚地域センター",
    "戸塚地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-93": [
    "落合第一地域センター",
    "落合第一地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-94": [
    "落合第二地域センター",
    "落合第二地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-95": [
    "柏木地域センター",
    "柏木地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-96": [
    "角筈地域センター",
    "角筈地域センター管理運営委員会",
  ],
  "shinjuku-2026-r4-gian-97": [
    "あゆみの家",
    "社会福祉法人新宿区障害者福祉協会",
  ],
  "shinjuku-2026-r4-gian-98": [
    "百人町地域交流館",
    "百人町児童館",
    "株式会社ポピンズエデュケア",
  ],
  "shinjuku-2026-r4-gian-99": [
    "区民ギャラリー",
    "環境",
    "特定非営利活動法人新宿環境活動ネット",
  ],
};

export const r8_4BillVotes: SeedBillVotes[] = [
  {
    billKey: "shinjuku-2026-r4-gian-81",
    titleInSource: "令和8年度新宿区一般会計補正予算（第6号）",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-100",
    titleInSource: "令和8年度新宿区一般会計補正予算（第7号）",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-82",
    titleInSource: "令和8年度新宿区国民健康保険特別会計補正予算（第2号）",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-101",
    titleInSource: "令和8年度新宿区国民健康保険特別会計補正予算（第3号）",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-102",
    titleInSource: "令和8年度新宿区介護保険特別会計補正予算（第3号）",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-103",
    titleInSource: "令和8年度新宿区後期高齢者医療特別会計補正予算（第2号）",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-83",
    titleInSource: "新宿区次世代育成協議会条例の一部を改正する等の条例",
    marks: "○○×○○○○×○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-84",
    titleInSource:
      "新宿区リサイクル及び一般廃棄物の処理に関する条例の一部を改正する条例",
    marks: "○○×○○○○×○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-104",
    titleInSource:
      "新宿区議会議員の議員報酬及び費用弁償等に関する条例の一部を改正する条例",
    marks: "○○×○○×○×○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-105",
    titleInSource: "新宿区長及び副区長の給料等及び旅費条例の一部を改正する条例",
    marks: "○○×○○×○×○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-106",
    titleInSource: "新宿区監査委員の給料等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-107",
    titleInSource:
      "新宿区選挙管理委員会の委員等の報酬及び費用弁償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-108",
    titleInSource:
      "新宿区教育委員会教育長の給料等及び勤務等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-109",
    titleInSource:
      "新宿区教育委員会の委員の報酬及び費用弁償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-110",
    titleInSource: "新宿区職員の給与に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-111",
    titleInSource:
      "新宿区一般職の任期付職員の採用及び給与の特例に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-112",
    titleInSource:
      "新宿区会計年度任用職員の給与及び費用弁償に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-113",
    titleInSource:
      "新宿区職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-114",
    titleInSource: "新宿区幼稚園教育職員の給与に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
    notes: {
      新宿会: "1人棄権",
    },
  },
  {
    billKey: "shinjuku-2026-r4-gian-115",
    titleInSource:
      "新宿区幼稚園教育職員の給与等に関する特別措置に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-116",
    titleInSource:
      "新宿区幼稚園教育職員の勤務時間、休日、休暇等に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-85",
    titleInSource:
      "新宿区立四谷小学校及び四谷子ども園機械設備改修その他工事請負契約",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-gian-86",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: [
      "新宿ＮＰＯ協働推進センター",
      "街活性室・クリアソン新宿共同事業体",
    ],
  },
  {
    billKey: "shinjuku-2026-r4-gian-87",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["四谷地域センター", "四谷地域センター運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-88",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["牛込簞笥地域センター", "牛込簞笥地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-89",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["榎町地域センター", "榎町地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-90",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["若松地域センター", "若松地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-91",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["大久保地域センター", "大久保地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-92",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["戸塚地域センター", "戸塚地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-93",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["落合第一地域センター", "落合第一地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-94",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["落合第二地域センター", "落合第二地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-95",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["柏木地域センター", "柏木地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-96",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["角筈地域センター", "角筈地域センター管理運営委員会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-97",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: ["あゆみの家", "社会福祉法人新宿区障害者福祉協会"],
  },
  {
    billKey: "shinjuku-2026-r4-gian-98",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○××○",
    result: "可決",
    identifyBy: [
      "百人町地域交流館",
      "百人町児童館",
      "株式会社ポピンズエデュケア",
    ],
  },
  {
    billKey: "shinjuku-2026-r4-gian-99",
    titleInSource: "公の施設の指定管理者の指定について",
    marks: "○○○○○○○○○",
    result: "可決",
    identifyBy: [
      "区民ギャラリー",
      "環境",
      "特定非営利活動法人新宿環境活動ネット",
    ],
  },
  {
    billKey: "shinjuku-2026-r4-giin-15",
    titleInSource: "新宿区立学校における学用品の給付に関する条例",
    marks: "××○××××○×",
    result: "否決",
  },
  {
    billKey: "shinjuku-2026-r4-giin-16",
    titleInSource: "新宿区立学校における修学旅行費の無償化に関する条例",
    marks: "××○××××○×",
    result: "否決",
  },
  {
    billKey: "shinjuku-2026-r4-giin-17",
    titleInSource: "新宿区議会の個人情報の保護に関する条例の一部を改正する条例",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-giin-18",
    titleInSource: "火葬場の整備等に対する国の財政支援を求める意見書",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-giin-19",
    titleInSource:
      "地方公共団体の情報システム標準化に伴うセキュリティ対策の強化を求める意見書",
    marks: "○○○○○○○○○",
    result: "可決",
  },
  {
    billKey: "shinjuku-2026-r4-giin-20",
    titleInSource:
      "医療的ケア児ならびに重症心身障害児者を社会全体で温かく守るための支援の充実を求める意見書",
    marks: "○○○○○○○○○",
    result: "可決",
  },
];

export const R8_4_UNSEEDED_ROWS = {
  titles: [
    "新宿区名誉区民選定の同意について",
    "人権擁護委員候補者の推薦に関する意見の聴取について",
  ],
  tableRows: 44,
};
