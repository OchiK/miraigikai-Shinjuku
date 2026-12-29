import { describe, expect, it } from "vitest";
import { EXPENDITURE } from "./budget-data";
import { MY_TAX_CATEGORIES } from "./my-tax-categories";

describe("My Taxes category notes", () => {
  it("matches all thirteen official expenditure categories in order", () => {
    expect(MY_TAX_CATEGORIES.map(({ number }) => number)).toEqual(
      EXPENDITURE.map(({ number }) => number)
    );
    expect(MY_TAX_CATEGORIES).toHaveLength(13);
  });

  it("places debt, savings and contingency in a separate group", () => {
    expect(
      MY_TAX_CATEGORIES.filter(({ kind }) => kind === "reserve").map(
        ({ number }) => number
      )
    ).toEqual([11, 12, 13]);
  });

  it.each(
    MY_TAX_CATEGORIES
  )("includes bilingual notes and printed source pages for category $number", ({
    source,
    sourcePages,
    name,
    description,
  }) => {
    expect(name.en.trim()).not.toBe("");
    expect(description.ja.trim()).not.toBe("");
    expect(description.en.trim()).not.toBe("");
    expect(sourcePages.length).toBeGreaterThan(0);
    for (const page of sourcePages) {
      const [first, last] =
        source === "expenditureFirst" ? [158, 243] : [244, 339];
      expect(page).toBeGreaterThanOrEqual(first);
      expect(page).toBeLessThanOrEqual(last);
    }
  });
});
