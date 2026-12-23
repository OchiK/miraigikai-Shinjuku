import { describe, expect, it } from "vitest";
import { BUDGET_TOTALS, EXPENDITURE } from "../budget-data";
import { buildFundingFlow } from "./build-funding-flow";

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
  ] as const)("%sのラベルが重ならず、図の高さに収まる", (_, nodes) => {
    const centers = nodes.map((node) => node.y + node.height / 2);
    for (let i = 1; i < centers.length; i++) {
      expect(centers[i] - centers[i - 1]).toBeGreaterThanOrEqual(30);
    }
    for (const node of nodes) {
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y + node.height).toBeLessThanOrEqual(flow.height + 0.001);
    }
  });

  it("入力の並びを変えない", () => {
    expect(EXPENDITURE[0].name).toBe("議会費");
  });
});
