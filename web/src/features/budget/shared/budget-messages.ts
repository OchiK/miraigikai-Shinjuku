import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import type { FundingKey } from "./types";

export type BudgetMessages = {
  metaTitle: string;
  metaDescription: string;
  heading: string;
  lead: string;
  categoryNamesNotice: string | null;
  stats: { total: string; previous: string; change: string };
  revenue: { heading: string; body: string };
  spending: { heading: string; body: string };
  flow: {
    heading: string;
    body: string;
    limit: string;
    from: string;
    to: string;
    chartLabel: string;
    shareOfTotal: string;
    selectedFundingNote: string;
    clear: string;
    funding: Record<FundingKey, string>;
  };
  versusPrevious: (change: string) => string;
  table: {
    show: (subject: string) => string;
    unit: string;
    category: string;
    current: string;
    previous: string;
    change: string;
    total: string;
  };
  bills: { heading: string; body: string; sessionLink: string };
  notes: { heading: string; items: string[] };
  sources: { heading: string; page: string; details: string; budget: string };
};

const messages: Record<PublicLocale, BudgetMessages> = {
  ja: {
    metaTitle: "新宿区の予算（令和8年度）",
    metaDescription:
      "令和8年度の新宿区一般会計当初予算が、どこから入り、何に使われる計画かを、区の予算書の数字で示します。",
    heading: "新宿区の予算",
    lead: "令和8年度（2026年度）の一般会計当初予算です。区のお金がどこから入り、何に使われる計画かを、区の予算書の数字で示します。",
    categoryNamesNotice: null,
    stats: {
      total: "予算の総額",
      previous: "前年度予算額",
      change: "前年度との差",
    },
    revenue: {
      heading: "どこから入るか（歳入）",
      body: "予算書の分類（款）ごとに、金額の大きい順に並べています。",
    },
    spending: {
      heading: "何に使うか（歳出）",
      body: "予算書の分類（款）ごとに、金額の大きい順に並べています。",
    },
    flow: {
      heading: "使い道ごとの財源",
      body: "左が財源の区分、右が使い道です。帯が太いほど金額が大きくなります。財源か使い道の名前を選ぶと、その帯だけを強調して内訳を示します。",
      limit:
        "「一般財源」と「その他」に歳入のどの項目がいくら入るかは、予算書の総括表には書かれていません。そのため、歳入の項目と使い道は直接つないでいません。",
      from: "財源",
      to: "使い道",
      chartLabel:
        "財源の4区分から、使い道の13分類への流れ図。同じ数字を下の表に示しています。",
      shareOfTotal: "予算の総額に占める割合",
      selectedFundingNote:
        "右の使い道には、この財源から入る金額を表示しています。",
      clear: "選択を解除",
      funding: {
        general: "一般財源",
        grants: "国・都支出金",
        other: "その他",
        bonds: "特別区債",
      },
    },
    versusPrevious: (change) => `前年度との差 ${change}`,
    table: {
      show: (subject) => `${subject}の表を見る`,
      unit: "単位：千円",
      category: "項目",
      current: "本年度",
      previous: "前年度",
      change: "増減",
      total: "合計",
    },
    bills: {
      heading: "関連する議案",
      body: "当初予算と補正予算の議案です。",
      sessionLink: "令和8年第1回定例会の議案一覧を見る",
    },
    notes: {
      heading: "数字の見方",
      items: [
        "当初予算は、年度が始まる前に決めた計画です。実際に使った金額（決算）とは異なります。",
        "補正予算による変更は、この数字に含まれていません。",
        "国民健康保険・介護保険・後期高齢者医療の特別会計は含まれていません。",
        "億円・万円の金額と割合は四捨五入しているため、合計が合わないことがあります。正確な金額は表で確認できます。",
        "このページは新宿区の公式ページではありません。正確な内容は区の予算書で確認してください。",
      ],
    },
    sources: {
      heading: "出典",
      page: "新宿区「令和8年度予算書」",
      details: "一般会計予算説明書（32〜35ページの総括表、PDF）",
      budget: "各会計予算（第1号議案、PDF）",
    },
  },
  en: {
    metaTitle: "Shinjuku City Budget (FY2026)",
    metaDescription:
      "Where Shinjuku City's FY2026 initial general account budget is planned to come from and how the city plans to spend it, based on the city's budget documents.",
    heading: "Shinjuku City budget",
    lead: "This is the initial general account budget for fiscal year 2026 (Reiwa 8). It shows where the city plans to get its money and how it plans to spend it, using figures from the city's budget documents.",
    categoryNamesNotice:
      "Budget category names are shown in Japanese, as they appear in the official documents.",
    stats: {
      total: "Total budget",
      previous: "Previous year",
      change: "Change",
    },
    revenue: {
      heading: "Where the money comes from",
      body: "Official revenue categories, largest first.",
    },
    spending: {
      heading: "How the city plans to spend it",
      body: "Official spending categories, largest first.",
    },
    flow: {
      heading: "How each area is funded",
      body: "Funding types are on the left and spending areas on the right. Wider bands mean larger amounts. Select a funding type or spending area to highlight its bands and see the breakdown.",
      limit:
        "The summary tables do not say how much of each revenue category goes into “General funds” or “Other”, so this chart does not link individual revenue categories to spending.",
      from: "Funding",
      to: "Spending",
      chartLabel:
        "Flow chart from four funding types to 13 spending categories. The same figures are in the table below.",
      shareOfTotal: "Share of total budget",
      selectedFundingNote:
        "The spending areas on the right now show the amount from this funding type.",
      clear: "Clear selection",
      funding: {
        general: "General funds",
        grants: "National and Tokyo grants",
        other: "Other",
        bonds: "City bonds",
      },
    },
    versusPrevious: (change) => `vs. previous year: ${change}`,
    table: {
      show: (subject) => `Show table: ${subject}`,
      unit: "Unit: thousand yen",
      category: "Category",
      current: "FY2026",
      previous: "Previous year",
      change: "Change",
      total: "Total",
    },
    bills: {
      heading: "Related bills",
      body: "Bills for the initial budget and supplementary budgets. Bill titles are in Japanese.",
      sessionLink: "See bills from the first regular session of 2026",
    },
    notes: {
      heading: "About these figures",
      items: [
        "The initial budget is a plan adopted before the fiscal year begins. It is not the amount actually spent.",
        "Changes made by supplementary budgets are not included.",
        "The special accounts for National Health Insurance, long-term care insurance, and medical care for older people are not included.",
        "Amounts in billions and millions and percentages are rounded, so they may not add up exactly. The tables show exact figures.",
        "This is not an official Shinjuku City page. Check the city's budget documents for authoritative information.",
      ],
    },
    sources: {
      heading: "Sources (in Japanese)",
      page: "Shinjuku City: FY2026 budget documents",
      details:
        "General account budget details (summary tables, pp. 32–35, PDF)",
      budget: "Budgets for all accounts (Bill No. 1, PDF)",
    },
  },
};

export function getBudgetMessages(locale: PublicLocale): BudgetMessages {
  return messages[locale];
}
