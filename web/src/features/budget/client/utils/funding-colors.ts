import type { FundingKey } from "../../shared/types";

/**
 * 上下に隣り合う帯がP型・D型色覚でも見分けられる順（隣接 ΔE 15 以上）。
 * 区分名を必ず添え、色だけで区別しない。
 */
export const FUNDING_COLORS: Record<FundingKey, { bar: string; band: string }> =
  {
    general: {
      bar: "bg-terracotta-500",
      band: "fill-terracotta-500 stroke-terracotta-500 stroke-0",
    },
    grants: {
      bar: "bg-sage-700",
      band: "fill-sage-700 stroke-sage-700 stroke-0",
    },
    other: {
      bar: "bg-terracotta-400",
      band: "fill-terracotta-400 stroke-terracotta-400 stroke-0",
    },
    bonds: {
      bar: "bg-sage-600",
      band: "fill-sage-600 stroke-sage-600 stroke-0",
    },
  };
