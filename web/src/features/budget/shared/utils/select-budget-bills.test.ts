import { describe, expect, it } from "vitest";
import { selectBudgetBills } from "./select-budget-bills";

describe("selectBudgetBills", () => {
  it("令和8年度一般会計だけを、当初予算・補正の号数順に返す", () => {
    const names = [
      "令和8年度新宿区一般会計補正予算（第10号）",
      "令和8年度新宿区一般会計補正予算（第２号）",
      "令和7年度新宿区一般会計補正予算（第14号）",
      "令和8年度新宿区国民健康保険特別会計予算",
      "令和8年度新宿区一般会計予算",
      "新宿区特別区税条例の一部を改正する条例",
    ];
    expect(
      selectBudgetBills(names.map((name) => ({ name }))).map((b) => b.name)
    ).toEqual([names[4], names[1], names[0]]);
  });
});
