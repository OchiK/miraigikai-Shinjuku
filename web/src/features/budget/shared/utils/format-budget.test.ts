import { describe, expect, it } from "vitest";
import {
  formatBudgetAmount,
  formatBudgetChange,
  formatBudgetShare,
} from "./format-budget";

describe("formatBudgetAmount", () => {
  it.each([
    [187_835_560, "1,878.4億円", "¥187.8 billion"],
    [519_869, "5.2億円", "¥519.9 million"],
    [34_873, "3,487万円", "¥34.9 million"],
    [99_995, "1.0億円", "¥100.0 million"],
    [99_994, "9,999万円", "¥100.0 million"],
    [999_950, "10.0億円", "¥1.0 billion"],
    [999_949, "10.0億円", "¥999.9 million"],
    [1, "1,000円", "¥1,000"],
    [0, "0円", "¥0"],
  ])("%d千円を読みやすい単位にする", (value, ja, en) => {
    expect(formatBudgetAmount(value, "ja")).toBe(ja);
    expect(formatBudgetAmount(value, "en")).toBe(en);
  });
});

describe("formatBudgetChange", () => {
  it("増・減・増減なしを文字で区別する", () => {
    expect(formatBudgetChange(2_911_251, "ja")).toBe("+29.1億円");
    expect(formatBudgetChange(-624_669, "ja")).toBe("−6.2億円");
    expect(formatBudgetChange(-624_669, "en")).toBe("−¥624.7 million");
    expect(formatBudgetChange(0, "ja")).toBe("増減なし");
    expect(formatBudgetChange(0, "en")).toBe("No change");
  });
});

describe("formatBudgetShare", () => {
  it("小数第1位まで示し、小さな値を0%にしない", () => {
    expect(formatBudgetShare(49_684_657, 187_835_560, "ja")).toBe("26.5%");
    expect(formatBudgetShare(1, 187_835_560, "ja")).toBe("0.1%未満");
    expect(formatBudgetShare(1, 187_835_560, "en")).toBe("under 0.1%");
    expect(formatBudgetShare(0, 187_835_560, "ja")).toBe("0.0%");
  });
});
