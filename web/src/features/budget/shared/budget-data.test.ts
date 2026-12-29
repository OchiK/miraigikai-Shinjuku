import { describe, expect, it } from "vitest";
import {
  BUDGET_TOTALS,
  EXPENDITURE,
  RESIDENT_TAX_REVENUE,
  REVENUE,
} from "./budget-data";
import { FUNDING_KEYS } from "./types";
import { formatBudgetShare } from "./utils/format-budget";

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("令和8年度当初予算データ", () => {
  it("一般財源総額に対する特別区民税の規模は44.6%", () => {
    expect(
      formatBudgetShare(
        RESIDENT_TAX_REVENUE,
        BUDGET_TOTALS.funding.general,
        "ja"
      )
    ).toBe("44.6%");
  });

  it.each([
    ["歳入", REVENUE, 21],
    ["歳出", EXPENDITURE, 13],
  ] as const)("%sの合計が印刷された合計欄と一致する", (_, rows, count) => {
    expect(rows).toHaveLength(count);
    expect(sum(rows.map((r) => r.current))).toBe(BUDGET_TOTALS.current);
    expect(sum(rows.map((r) => r.previous))).toBe(BUDGET_TOTALS.previous);
    expect(sum(rows.map((r) => r.printedChange))).toBe(BUDGET_TOTALS.change);
  });

  it.each([
    ...REVENUE,
    ...EXPENDITURE,
  ])("$name の増減が印刷された比較増減と一致する", (row) => {
    expect(row.current - row.previous).toBe(row.printedChange);
  });

  it.each(EXPENDITURE)("$name の財源内訳の合計が予算額と一致する", (row) => {
    expect(sum(Object.values(row.funding))).toBe(row.current);
  });

  it.each(FUNDING_KEYS)("財源 %s の合計が印刷された合計欄と一致する", (key) => {
    expect(sum(EXPENDITURE.map((r) => r.funding[key]))).toBe(
      BUDGET_TOTALS.funding[key]
    );
  });

  it("国・都支出金と特別区債は、歳入の款と財源内訳で一致する", () => {
    const revenue = (name: string) =>
      REVENUE.find((r) => r.name === name)?.current ?? 0;
    expect(revenue("国庫支出金") + revenue("都支出金")).toBe(
      BUDGET_TOTALS.funding.grants
    );
    expect(revenue("特別区債")).toBe(BUDGET_TOTALS.funding.bonds);
  });
});
