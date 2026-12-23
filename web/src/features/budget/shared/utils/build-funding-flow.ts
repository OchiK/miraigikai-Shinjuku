import {
  type ExpenditureCategory,
  FUNDING_KEYS,
  type FundingKey,
} from "../types";

type FlowNode = {
  value: number;
  y: number;
  height: number;
  /** ラベルとタップ領域を置く段。帯が細くても高さは MIN_SLOT 以上 */
  slotY: number;
  slotHeight: number;
};
export type FundingNode = FlowNode & { key: FundingKey };
export type SpendingNode = FlowNode & { name: string };
export type FundingLink = {
  key: FundingKey;
  name: string;
  value: number;
  /** viewBox の幅 100 を基準にした帯のパス */
  path: string;
};

export type FundingFlow = {
  height: number;
  funding: FundingNode[];
  spending: SpendingNode[];
  links: FundingLink[];
};

/** 金額の合計を表す高さ（px） */
const VALUE_HEIGHT = 400;
/** 段の最小の高さ（px）。タップ領域の下限 44px に合わせる */
export const MIN_SLOT = 44;
const GAP = 4;

/** 最小の段を保ちながら、項目を上から積む。全体の高さは余白で揃える */
function stack(
  values: number[],
  total: number,
  chartHeight?: number
): { nodes: FlowNode[]; height: number } {
  const heights = values.map((value) => (value / total) * VALUE_HEIGHT);
  const slots = heights.map((height) => Math.max(height, MIN_SLOT));
  const slotTotal = slots.reduce((a, b) => a + b, 0);
  const gaps = Math.max(values.length - 1, 1);
  const gap = chartHeight ? (chartHeight - slotTotal) / gaps : GAP;
  let top = 0;
  const nodes = values.map((value, i) => {
    const slotY = top;
    top += slots[i] + gap;
    return {
      value,
      y: slotY + (slots[i] - heights[i]) / 2,
      height: heights[i],
      slotY,
      slotHeight: slots[i],
    };
  });
  return { nodes, height: slotTotal + gap * (values.length - 1) };
}

/** 財源4区分から歳出の款への流れ。予算書の財源内訳の値だけを使う */
export function buildFundingFlow(
  rows: readonly ExpenditureCategory[]
): FundingFlow {
  const sorted = [...rows].sort((a, b) => b.current - a.current);
  const total = sorted.reduce((sum, row) => sum + row.current, 0);
  const right = stack(
    sorted.map((row) => row.current),
    total
  );
  const left = stack(
    FUNDING_KEYS.map((key) =>
      sorted.reduce((sum, row) => sum + row.funding[key], 0)
    ),
    total,
    right.height
  );
  const spending = right.nodes.map((node, i) => ({
    ...node,
    name: sorted[i].name,
  }));
  const funding = left.nodes.map((node, i) => ({
    ...node,
    key: FUNDING_KEYS[i],
  }));

  const spendingOffset = spending.map((node) => node.y);
  const links = funding.flatMap((source) => {
    let y0 = source.y;
    return sorted.flatMap((row, i) => {
      const value = row.funding[source.key];
      if (value === 0) return [];
      const h = (value / total) * VALUE_HEIGHT;
      const y1 = spendingOffset[i];
      const path = [
        `M0,${y0}`,
        `C50,${y0} 50,${y1} 100,${y1}`,
        `L100,${y1 + h}`,
        `C50,${y1 + h} 50,${y0 + h} 0,${y0 + h}`,
        "Z",
      ].join(" ");
      y0 += h;
      spendingOffset[i] += h;
      return [{ key: source.key, name: row.name, value, path }];
    });
  });

  return { height: right.height, funding, spending, links };
}
