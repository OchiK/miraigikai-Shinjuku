import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { BUDGET_FISCAL_YEAR } from "./budget-data";
import type { TaxInputError } from "./utils/parse-tax-input";

const { western, reiwa } = BUDGET_FISCAL_YEAR;

export const MY_TAX_SOURCES = {
  calculator: "https://www.city.shinjuku.lg.jp/hoken/zeimu01_000001_00034.html",
  taxNotice: "https://www.city.shinjuku.lg.jp/hoken/zeimu01_000001_00023.html",
  taxGuide: "https://www.city.shinjuku.lg.jp/hoken/file04_03_00001.html",
  generalFunds: "https://www.city.shinjuku.lg.jp/content/000470694.pdf#page=10",
  contingency: "https://laws.e-gov.go.jp/law/322AC0000000067#Mp-At_217",
} as const;

const MESSAGES = {
  ja: {
    heading: "わたしの税金",
    lead: `新宿区の令和${reiwa}年度（${western}年度）当初予算をもとに、特別区民税の金額を、一般財源の使い道の割合で分けてみます。実際に納めた税金の行き先を追ったものではありません。`,
    metaDescription: `新宿区の令和${reiwa}年度（${western}年度）当初予算をもとに、特別区民税の金額を13の使い道に振り分ける試算です。`,
    entryLead:
      "たとえば、特別区民税が年10万円なら、区の予算の割合に合わせるといくらずつになるでしょうか。",
    entryAction: "税金の使い道を試算する",
    back: "新宿区の予算に戻る",
    examples: "金額の例から選ぶ",
    exampleButton: (yen: number) => `${yen / 10_000}万円`,
    enterAmount: "自分の金額を入れる",
    inputLabel: "特別区民税の年額",
    inputUnit: "円／年",
    submit: "試算する",
    privacy: "入力した金額は保存も送信もしません。",
    helpHeading: "どの金額を入れればよいですか？",
    helpBody:
      "税額通知書で、特別区民税の所得割額と均等割額を足した年額を使います。都民税と森林環境税は含めません。ふるさと納税などの税額控除がある場合は、控除が反映された金額を使ってください。",
    helpYear:
      "新宿区の税額試算ページで案内されているのは令和9年度（2027年度）分です。利用する前に、対象の年度を確認してください。",
    helpLink: "新宿区の税額試算ページ",
    idle: "上の例を選ぶか、ご自身の特別区民税額を入れて試算できます。",
    zero: "特別区民税がかからない場合もあります。上の例を選ぶと、使い道の割合を見られます。",
    errors: {
      empty: "特別区民税の年額を入れてください。",
      invalid: "1円単位の金額を数字で入れてください。入力例は「100,000」です。",
      tooLarge: "99,999,999円以下の金額を入れてください。",
    } satisfies Record<TaxInputError, string>,
    resultHeading: "試算結果",
    exampleResult: "例の金額で試算",
    personalResult: "入力した金額で試算",
    resultLabel: "特別区民税の年額",
    yen: (amount: number) => `${amount.toLocaleString("ja-JP")}円`,
    daily: (yen: string) => `1日あたり約${yen}`,
    underOne: "1日あたり1円未満",
    serviceHeading: "区の事業・サービス",
    reserveHeading: "借金の返済・貯金・予備のお金",
    total: "年間の試算額の合計",
    descriptionNote:
      "各分野の説明は、区の予算書をもとにAIが下書きし、当サイトがまとめたものです。",
    descriptionSourceLabel: "説明の出典（予算書のページ）",
    budgetAmountSourceLabel: "予算額の出典（予算書のページ）",
    printedPage: (page: number) => `予算説明書 ${page}ページ（PDF）`,
    contingencyDefinition: "予備費の定義（地方自治法 第217条）",
    methodHeading: "試算のしくみ",
    methodPool: (share: string) =>
      `一般財源は、区が使い道を決められるお金です。特別区民税の予算額は、一般財源の総額の約${share}に当たります（当サイトの計算）。特別区民税は、特別区交付金や地方消費税交付金などと合わせて使われます。特定の税金を、特定の事業やサービスに割り当てているわけではありません。`,
    methodAllocation:
      "入力した金額を、13の分野の一般財源の割合で分け、合計が元の金額と一致するように1円単位に丸めています。1日あたりの金額は、年間の試算額を年度の日数で割っためやすです。",
    methodAllocationSource: "割合の出典（予算説明書34〜35ページ、PDF）",
    methodScope: `令和${reiwa}年度の一般会計当初予算を使っています。補正予算や決算は反映していません。特別会計への繰出金は、一般会計から出すお金として含まれます。みらい議会は新宿区の公式サイトではありません。`,
    sourcesHeading: "出典",
    sourceLabels: {
      page: "新宿区の予算書・予算説明書",
      details: "予算説明書の総括・歳入（32〜37ページ、PDF）",
      expenditureFirst: "予算説明書の歳出（款1〜5、PDF）",
      expenditureSecond: "予算説明書の歳出（款6〜13、PDF）",
      taxNotice: `令和${reiwa}年度の税額通知書（新宿区）`,
      taxGuide: "住民税について（新宿区）",
      generalFunds: "一般財源の定義（新宿区、PDF）",
      contingency: "予備費の根拠（地方自治法 第217条）",
    },
  },
  en: {
    heading: "My Taxes",
    lead: `See how an annual Shinjuku ward resident tax amount would divide across the spending categories in the FY${western} initial budget. The estimate uses each category’s share of general funds and cannot trace where anyone’s payment went.`,
    metaDescription: `Explore how an annual Shinjuku ward resident tax amount would divide across thirteen categories in the FY${western} initial budget.`,
    entryLead:
      "If your annual ward resident tax were ¥100,000, how would that amount split across Shinjuku’s budget categories?",
    entryAction: "Explore My Taxes",
    back: "Back to Shinjuku’s budget",
    examples: "Choose an example amount",
    exampleButton: (yen: number) => `¥${yen.toLocaleString("en-US")}`,
    enterAmount: "Enter your own amount",
    inputLabel: "Annual ward resident tax",
    inputUnit: "yen per year",
    submit: "Show estimate",
    privacy:
      "The amount you enter stays on this page. We do not save or send it.",
    helpHeading: "Which amount should I enter?",
    helpBody:
      "On your tax notice, add the income-based amount and flat-rate amount for ward resident tax (特別区民税) for the year. Leave out the Tokyo metropolitan resident tax and the forest environment tax. Use the amount after any credits, including credits for hometown tax donations (ふるさと納税).",
    helpYear:
      "Shinjuku’s tax estimation page currently points to its FY2027 calculator. Check which tax year you need before using it.",
    helpLink: "Shinjuku’s official tax estimation page (in Japanese)",
    idle: "Choose an example or enter your ward resident tax to see an estimate.",
    zero: "Some residents owe no ward resident tax. Choose an example above to explore the spending shares.",
    errors: {
      empty: "Enter your annual ward resident tax.",
      invalid: "Enter an amount in whole yen, such as 100,000.",
      tooLarge: "Enter an amount of ¥99,999,999 or less.",
    } satisfies Record<TaxInputError, string>,
    resultHeading: "Estimated breakdown",
    exampleResult: "Based on an example amount",
    personalResult: "Based on your entered amount",
    resultLabel: "Annual ward resident tax",
    yen: (amount: number) => `¥${amount.toLocaleString("en-US")}`,
    daily: (yen: string) => `About ${yen} per day`,
    underOne: "Less than ¥1 per day",
    serviceHeading: "City programs and services",
    reserveHeading: "Debt repayment, savings, and contingency",
    total: "Total estimated for the year",
    descriptionNote:
      "We used AI to draft the category descriptions from Shinjuku’s budget documents and prepared them for this site.",
    descriptionSourceLabel: "Description sources (printed pages)",
    budgetAmountSourceLabel: "Budget figures (printed pages)",
    printedPage: (page: number) => `Budget book, page ${page} (PDF)`,
    contingencyDefinition:
      "Definition of contingency funds (Local Autonomy Act, Article 217)",
    methodHeading: "How this estimate works",
    methodPool: (share: string) =>
      `General funds are money the city can decide how to use. Based on this site’s calculation, the amount budgeted for ward resident tax is equivalent to about ${share} of total general funds. The city pools this tax with other general revenue, including allocations to special wards and local consumption tax grants. It does not assign a specific tax to a particular program or service.`,
    methodAllocation:
      "We split the entered amount across thirteen categories according to their shares of general funds. We round to whole yen so the category amounts add up to the amount entered. The daily figure divides the annual amount by the number of days in the budget year.",
    methodAllocationSource:
      "Source for the shares (budget book, pp. 34–35, PDF)",
    methodScope: `We use the FY${western} initial general account budget. Supplementary budgets and final accounts are outside this estimate. Transfers to special accounts count as general account spending. Mirai Gikai is an unofficial site.`,
    sourcesHeading: "Sources (in Japanese)",
    sourceLabels: {
      page: "Shinjuku’s budget documents",
      details: "Budget totals and revenue (pp. 32–37, PDF)",
      expenditureFirst: "Spending details (categories 1–5, PDF)",
      expenditureSecond: "Spending details (categories 6–13, PDF)",
      taxNotice: `FY${western} tax notice information (Shinjuku)`,
      taxGuide: "Resident tax guide (Shinjuku)",
      generalFunds: "Definition of general funds (Shinjuku, PDF)",
      contingency: "Contingency funds (Local Autonomy Act, Article 217)",
    },
  },
};

export function getMyTaxMessages(locale: PublicLocale) {
  return MESSAGES[locale];
}
