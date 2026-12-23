import { describe, expect, it } from "vitest";
import { BUDGET_TOTALS, EXPENDITURE } from "../budget-data";
import { buildFundingFlow, MIN_SLOT } from "./build-funding-flow";

describe("buildFundingFlow", () => {
  const flow = buildFundingFlow(EXPENDITURE);

  it("帯の合計が総額と一致し、0円の帯は作らない", () => {
    expect(flow.links.reduce((sum, link) => sum + link.value, 0)).toBe(
      BUDGET_TOTALS.current
    );
    expect(flow.links.every((link) => link.value > 0)).toBe(true);
  });

  it("使い道を金額の大きい順に並べる", () => {
    const values = flow.spending.map((node) => node.value);
    expect(values).toEqual([...values].sort((a, b) => b - a));
    expect(flow.spending[0].name).toBe("福祉費");
  });

  it.each([
    ["財源", flow.funding],
    ["使い道", flow.spending],
  ] as const)("%sのタップ領域が44px以上で重ならず、図の高さに収まる", (_, nodes) => {
    expect(MIN_SLOT).toBeGreaterThanOrEqual(44);
    let previousEnd = 0;
    for (const node of nodes) {
      expect(node.slotHeight).toBeGreaterThanOrEqual(MIN_SLOT);
      expect(node.slotY).toBeGreaterThanOrEqual(previousEnd);
      expect(node.y).toBeGreaterThanOrEqual(node.slotY);
      previousEnd = node.slotY + node.slotHeight;
      expect(node.y + node.height).toBeLessThanOrEqual(previousEnd + 0.001);
    }
    expect(previousEnd).toBeLessThanOrEqual(flow.height + 0.001);
  });

  it("モバイルで財源の棒の上に置くラベルが、前の棒に重ならない", () => {
    for (let i = 1; i < flow.funding.length; i++) {
      const previous = flow.funding[i - 1];
      const space = flow.funding[i].y - (previous.y + previous.height);
      expect(space).toBeGreaterThanOrEqual(MIN_SLOT);
    }
  });

  it("入力の並びを変えない", () => {
    expect(EXPENDITURE[0].name).toBe("議会費");
  });
});
