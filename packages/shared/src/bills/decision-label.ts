/**
 * 議案のステータス表示ラベル。
 *
 * web と admin の双方が同じラベルを出す必要があるため、ここに一本化する。
 *
 * ## 議決用語を status_note から取る理由
 *
 * `bills.status` は `approved` / `rejected` のような粗い列挙で、議会が実際に用いる
 * 議決用語とは一対一に対応しない。たとえば新宿区議会 令和8年第2回定例会では、
 * 第42〜62号議案の議決結果は「原案可決」だが、承認第2号・第3号は専決処分の
 * 承認であり「承認」である。どちらも `status = approved` になるため、列挙だけを
 * 見て「可決」と表示すると承認案件を誤って表示することになる。
 *
 * 公式の議決用語は投入時に `bills.status_note`（例:「本会議で承認」）へ入っている。
 * そこで、議決済みのステータスに限り status_note に現れた公式用語を優先し、
 * 該当しなければ従来どおり列挙からラベルを引く。
 *
 * status_note は自由記述のため、ここでは既知の用語だけを拾う。将来 `decision_label`
 * のような専用カラムを持たせる場合も、置き換えるのはこのモジュールの内部だけで済む。
 */

/** bills.status の取りうる値 */
export type BillStatusKey =
  | "preparing"
  | "submitted"
  | "in_committee"
  | "plenary_session"
  | "approved"
  | "rejected"
  | "adopted"
  | "partially_adopted"
  | "reported";

export type BillStatusVariant = "light" | "default" | "dark" | "muted";

export interface BillDecisionInput {
  status: string;
  /** bills.status_note。公式の議決用語を含む想定 */
  statusNote?: string | null;
}

/**
 * 進捗表示の最終ステップに出す、肯定形と否定形の組。
 *
 * 議案は可決／否決だが、専決処分の承認は承認／不承認であり、請願は採択／不採択である。
 * 固定文言にすると、その議案では起こりえない議決の選択肢を並べることになる。
 */
export interface DecisionStepLabel {
  positive: string;
  negative: string;
}

const KAKETSU: DecisionStepLabel = { positive: "可決", negative: "否決" };
const SHONIN: DecisionStepLabel = { positive: "承認", negative: "不承認" };
const DOI: DecisionStepLabel = { positive: "同意", negative: "不同意" };
const NINTEI: DecisionStepLabel = { positive: "認定", negative: "不認定" };
const SAITAKU: DecisionStepLabel = { positive: "採択", negative: "不採択" };

interface OfficialDecisionTerm {
  /** status_note の中から探す公式用語 */
  term: string;
  /** 画面に出すラベル */
  label: string;
  variant: BillStatusVariant;
  /** 進捗表示の最終ステップに出す組。用語ごとに1か所で決める */
  stepPair?: DecisionStepLabel;
}

/**
 * 認識する公式の議決用語。
 *
 * 否決側の用語（不承認・不同意・不認定・不採択）は、肯定側の用語を部分文字列として
 * 含む。「不承認」に「承認」が含まれるため、単純な部分一致では否決を可決側として
 * 表示してしまう。これを配列の記述順で避けるのは壊れやすいので、
 * 実際の判定では用語の長い順に並べ替えて最長一致を採る（MATCHED_TERMS を参照）。
 * ここでの記述順は表示上の意味を持たない。
 *
 * 「原案可決」の表示は「可決」のままにしている。公式用語をそのまま出すと
 * 大半の議案が「原案可決」になり、やさしい言葉で伝えるという本サイトの方針から
 * 離れるため。区別が必要なのは可決と承認のように意味の異なる用語である。
 */
const OFFICIAL_DECISION_TERMS: OfficialDecisionTerm[] = [
  { term: "原案可決", label: "可決", variant: "default", stepPair: KAKETSU },
  {
    term: "修正可決",
    label: "修正可決",
    variant: "default",
    stepPair: KAKETSU,
  },
  { term: "可決", label: "可決", variant: "default", stepPair: KAKETSU },
  { term: "否決", label: "否決", variant: "dark", stepPair: KAKETSU },
  { term: "承認", label: "承認", variant: "default", stepPair: SHONIN },
  { term: "不承認", label: "不承認", variant: "dark", stepPair: SHONIN },
  { term: "同意", label: "同意", variant: "default", stepPair: DOI },
  { term: "不同意", label: "不同意", variant: "dark", stepPair: DOI },
  { term: "認定", label: "認定", variant: "default", stepPair: NINTEI },
  { term: "不認定", label: "不認定", variant: "dark", stepPair: NINTEI },
  { term: "採択", label: "採択", variant: "default", stepPair: SAITAKU },
  {
    term: "趣旨採択",
    label: "趣旨採択",
    variant: "default",
    stepPair: SAITAKU,
  },
  { term: "不採択", label: "不採択", variant: "dark", stepPair: SAITAKU },
];

/**
 * 判定に使う用語一覧。長い用語を先に見ることで最長一致にする。
 *
 * 「不承認」(3文字) は「承認」(2文字) より先に評価されるため、
 * 否定形を肯定形として拾うことがない。用語を追加するときも記述順を
 * 気にしなくてよい。
 */
const MATCHED_TERMS: readonly OfficialDecisionTerm[] = [
  ...OFFICIAL_DECISION_TERMS,
].sort((a, b) => b.term.length - a.term.length);

/**
 * 議決が済んだステータス。
 *
 * 審議中の議案の status_note に予定や経過が書かれていても議決用語として
 * 拾わないよう、参照先をこの集合に限定する。
 */
const DECIDED_STATUSES: ReadonlySet<string> = new Set<BillStatusKey>([
  "approved",
  "rejected",
  "adopted",
  "partially_adopted",
  "reported",
]);

/** status_note から公式の議決用語を取り出す。該当しなければ null */
export function resolveOfficialDecisionTerm({
  status,
  statusNote,
}: BillDecisionInput): OfficialDecisionTerm | null {
  if (!DECIDED_STATUSES.has(status)) {
    return null;
  }

  const note = statusNote?.trim();
  if (!note) {
    return null;
  }

  // 諮問の公式結果「決定」は、確定済みの組だけを認識する。
  // 自由記述の予定・否定や、別の status の「決定」を拾わない。
  // 付託省略の前置きは議決用語ではないので、外してから比べる。
  // 一次資料に対になる否定語はないため、進捗の選択肢は定義しない。
  if (
    status === "reported" &&
    note.replace(COMMITTEE_REFERRAL_OMITTED_NOTE, "") === "本会議で決定"
  ) {
    return { term: "決定", label: "決定", variant: "default" };
  }

  return MATCHED_TERMS.find((d) => note.includes(d.term)) ?? null;
}

/** 列挙から引く詳細ラベル（議決用語が取れない場合のフォールバック） */
function getStatusEnumLabel(status: string): string {
  switch (status) {
    case "preparing":
      return "準備中";
    case "submitted":
      return "上程済み";
    case "in_committee":
      return "委員会審査中";
    case "plenary_session":
      return "本会議採決中";
    case "approved":
      return "可決";
    case "rejected":
      return "否決";
    case "adopted":
      return "採択";
    case "partially_adopted":
      return "趣旨採択";
    case "reported":
      return "専決処分報告";
    default:
      return status;
  }
}

/** 列挙から引くカード用の簡略ラベル */
function getCardStatusEnumLabel(status: string): string {
  switch (status) {
    case "submitted":
    case "in_committee":
    case "plenary_session":
      return "議会審議中";
    case "approved":
      return "可決";
    case "rejected":
      return "否決";
    case "adopted":
      return "採択";
    case "partially_adopted":
      return "趣旨採択";
    case "reported":
      return "専決処分報告";
    default:
      return "議案上程前";
  }
}

/** 議案詳細・管理画面向けのステータスラベル */
export function getBillStatusLabel(input: BillDecisionInput): string {
  return (
    resolveOfficialDecisionTerm(input)?.label ?? getStatusEnumLabel(input.status)
  );
}

/** 一覧カード向けの簡略ステータスラベル */
export function getBillCardStatusLabel(input: BillDecisionInput): string {
  return (
    resolveOfficialDecisionTerm(input)?.label ??
    getCardStatusEnumLabel(input.status)
  );
}

/** ステータスに対応する Badge の variant */
export function getBillStatusVariant(
  input: BillDecisionInput
): BillStatusVariant {
  const decision = resolveOfficialDecisionTerm(input);
  if (decision) {
    return decision.variant;
  }

  switch (input.status) {
    case "submitted":
    case "in_committee":
    case "plenary_session":
      return "light";
    case "approved":
    case "adopted":
    case "partially_adopted":
    case "reported":
      return "default";
    case "rejected":
      return "dark";
    default:
      return "muted";
  }
}

/**
 * 審議ステータスの進捗表示で、最終ステップに出す見出しを返す。
 *
 * status_note から公式の議決用語が取れる場合は、その用語に対応する組を返す。
 * 取れない場合（審議中、status_note が空、未知の用語）は「可決／否決」を返す。
 */
export function getDecisionStepLabel(
  input: BillDecisionInput
): DecisionStepLabel {
  return resolveOfficialDecisionTerm(input)?.stepPair ?? KAKETSU;
}

/**
 * 委員会への付託を省略して本会議で議決したことを status_note に示す文言。
 * 会議録の「説明及び委員会付託を省略して採決します」に当たる（意見書など）。
 * seed が status_note の先頭に付け、web の審議の経過がこれを見て
 * 「委員会での審査」を省略として表示する。
 */
export const COMMITTEE_REFERRAL_OMITTED_NOTE = "委員会付託を省略し、";

/** status_note に委員会付託の省略が記されているか */
export function isCommitteeReferralOmitted(
  statusNote: string | null | undefined
): boolean {
  return statusNote?.includes(COMMITTEE_REFERRAL_OMITTED_NOTE) ?? false;
}
