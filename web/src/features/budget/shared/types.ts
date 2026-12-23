/** 歳入・歳出の款。金額はすべて千円 */
export type BudgetCategory = {
  /** 款の番号。原典との照合に使う。前年度にだけあった項目は null */
  number: number | null;
  name: string;
  current: number;
  previous: number;
  /** 予算書に印刷された「比較増減」。検算に使う */
  printedChange: number;
};

/** 予算書の「本年度予算額の財源内訳」の4区分。並びは図の上からの順 */
export const FUNDING_KEYS = ["general", "grants", "other", "bonds"] as const;
export type FundingKey = (typeof FUNDING_KEYS)[number];

export type ExpenditureCategory = BudgetCategory & {
  number: number;
  funding: Record<FundingKey, number>;
};
