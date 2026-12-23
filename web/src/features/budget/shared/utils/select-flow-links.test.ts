import { describe, expect, it } from "vitest";
import { EXPENDITURE } from "../budget-data";
import { buildFundingFlow } from "./build-funding-flow";
import { isSameSelection, selectFlowLinks } from "./select-flow-links";

const { links } = buildFundingFlow(EXPENDITURE);

describe("selectFlowLinks", () => {
  it("未選択ならすべての帯を返す", () => {
    expect(selectFlowLinks(links, null)).toEqual(links);
  });

  it("使い道を選ぶと、0円を除いた財源の内訳を返す", () => {
    const selected = selectFlowLinks(links, { side: "spending", id: "福祉費" });
    expect(selected.map(({ key, value }) => [key, value])).toEqual([
      ["general", 21_851_942],
      ["grants", 27_578_965],
      ["other", 253_750],
    ]);
  });

  it("財源を選ぶと、その財源が入る使い道だけを返す", () => {
    const selected = selectFlowLinks(links, { side: "funding", id: "bonds" });
    expect(selected.map(({ name, value }) => [name, value])).toEqual([
      ["子ども家庭費", 50_000],
      ["教育費", 554_000],
      ["土木費", 645_000],
      ["地域振興費", 1_194_000],
    ]);
  });
});

describe("isSameSelection", () => {
  it("同じ側の同じ項目だけを同一とみなす", () => {
    const bonds = { side: "funding", id: "bonds" } as const;
    expect(isSameSelection(null, bonds)).toBe(false);
    expect(isSameSelection({ ...bonds }, bonds)).toBe(true);
    expect(isSameSelection({ side: "funding", id: "other" }, bonds)).toBe(
      false
    );
    expect(isSameSelection({ side: "spending", id: "bonds" }, bonds)).toBe(
      false
    );
  });
});
