/** Canonical reference terms for the synced English drafts (R8-3, R8-4); these are not official English names. */
export const TRANSLATION_HEADINGS = {
  何にお金を使うのか: "What the money is for",
  どこからお金を出すのか: "Where the money comes from",
  債務負担行為の変更: "Changes to debt-burden commitments",
  "債務負担行為の追加・変更":
    "Additions and changes to debt-burden commitments",
  この議案のゆくえ: "What happened to this bill",
  この案件のゆくえ: "What happened to this item",
  分からないこと: "What the materials do not say",
  決算の全体: "The settlement as a whole",
  "主な歳入（収入済額）": "Main revenue (amounts received)",
  "主な歳出（支出済額）": "Main expenditure (amounts paid out)",
  主な歳入と歳出: "Main revenue and expenditure",
  "決算書・実績報告": "Settlement documents and performance reports",
  国民健康保険料: "National Health Insurance premiums",
  第65号議案との関係: "Relationship to Bill No. 65",
  第66号議案との関係: "Relationship to Bill No. 66",
  何が変わるのか: "What changes",
  いつから: "When it takes effect",
  なぜ改正するのか: "Why it is being amended",
  いくらになるのか: "What the amounts become",
  いつから適用されるのか: "When the changes apply",
  ESCO事業とは: "What an ESCO project is",
  契約の内容: "Contract details",
  お金の出どころ: "Where the money comes from",
  同じ定例会の関連議案: "Related bills in the same session",
  工事の内容: "What the construction covers",
  何を買うのか: "What is being purchased",
  何を放棄するのか: "What is being waived",
  事故の概要: "What happened in the accident",
  損害賠償額: "Amount of damages",
  訴訟の当事者: "Parties to the lawsuit",
  "事件の経過（議案本文による）": "Course of events (according to the bill)",
  区が求めること: "What the city is asking for",
  "予算の総額・規模": "Total and size of the budget",
  どういう仕組みの話か: "What this is about",
  "何が変わるのか（主な変更点）": "What changes (main changes)",
  いつから始まるのか: "When it starts",
} as const;

export const TRANSLATION_PARLIAMENTARY_GROUPS = {
  "自民・参政クラブ": "LDP and Sanseito Club",
  新宿区議会公明党: "Komeito, Shinjuku City Council",
  日本共産党新宿区議会議員団:
    "Japanese Communist Party Group, Shinjuku City Council",
  新宿未来の会: "Shinjuku Mirai no Kai",
  "立憲民主党・無所属クラブ":
    "Constitutional Democratic Party and Independents Club",
  "日本維新の会・新宿区議団":
    "Japan Innovation Party, Shinjuku City Council Group",
  "現役世代に優しい新宿・減税の会":
    "Shinjuku for the Working Generation, Tax Cut Group",
  アップデート新宿: "Update Shinjuku",
  "いのちの党 新宿": "Inochi no To Shinjuku",
} as const;

/** 2026-11-01 の改称・結成で R8-4 の賛否表に加わった会派名（英語は公式訳ではない）。 */
export const TRANSLATION_PARLIAMENTARY_GROUPS_R8_4 = {
  現役世代に優しい新宿: "Shinjuku for the Working Generation",
  新宿区議会立憲フォーラム: "Rikken Forum, Shinjuku City Council",
} as const;

/** 会派ごとに1行で示す賛否（R8-4 の形式）の訳語。 */
export const TRANSLATION_POSITIONS = {
  "賛成（○）": "For (○)",
  "反対（×）": "Against (×)",
} as const;

/** 棄権の注記は、原文にあるときだけ、この訳文で書く。 */
export const TRANSLATION_ABSTENTION_SENTENCES = {
  "新宿未来の会の欄は賛成（○）で、「1人棄権」と注記されています。":
    'The entry for Shinjuku Mirai no Kai (新宿未来の会) is For (○), with the note "1 abstention" (1人棄権).',
  "誰が棄権したかは、このPDFに載っていません。":
    "This PDF does not say who abstained.",
} as const;

export const TRANSLATION_RESULTS = {
  原案可決: "passed as originally proposed (原案可決)",
  可決: "passed (可決)",
  否決: "rejected (否決)",
  認定: "certified (認定)",
} as const;

/** Document titles and reference labels, not quotations of document wording. */
export const TRANSLATION_QUOTATION_EXEMPTIONS = [
  {
    english: "Bill Summaries and Deliberation Results",
    japanese: "議案の概要と審議結果",
    kind: "document-title",
  },
  { english: "Detailed", japanese: "くわしく", kind: "ui-label" },
] as const;

/** Era names and Western-year offsets, in newest-first order. */
export const TRANSLATION_ERAS = [
  { japanese: "令和", english: "Reiwa", base: 2018 },
  { japanese: "平成", english: "Heisei", base: 1988 },
  { japanese: "昭和", english: "Showa", base: 1925 },
  { japanese: "大正", english: "Taisho", base: 1911 },
  { japanese: "明治", english: "Meiji", base: 1867 },
] as const;
