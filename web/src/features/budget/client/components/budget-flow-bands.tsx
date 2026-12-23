"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { cn } from "@/lib/utils";
import type { BudgetMessages } from "../../shared/budget-messages";
import type { FundingLink } from "../../shared/utils/build-funding-flow";
import { formatBudgetAmount } from "../../shared/utils/format-budget";
import { FUNDING_COLORS } from "../utils/funding-colors";

type Props = {
  height: number;
  links: readonly FundingLink[];
  /** 強調する帯。未選択なら null */
  activeLinks: readonly FundingLink[] | null;
  messages: BudgetMessages["flow"];
  locale: PublicLocale;
};

/** 財源から使い道への帯 */
export function BudgetFlowBands({
  height,
  links,
  activeLinks,
  messages,
  locale,
}: Props) {
  return (
    <svg
      aria-hidden="true"
      className="h-full min-w-0 flex-1"
      preserveAspectRatio="none"
      viewBox={`0 0 100 ${height}`}
    >
      {links.map((link) => {
        const isActive = activeLinks?.includes(link);
        return (
          <path
            key={`${link.key}-${link.name}`}
            className={cn(
              "transition-opacity",
              FUNDING_COLORS[link.key].band,
              !activeLinks && "opacity-75 hover:opacity-100",
              activeLinks && !isActive && "opacity-10",
              // 1px に満たない帯も、選んだときは見えるようにする
              isActive && "stroke-1"
            )}
            vectorEffect="non-scaling-stroke"
            d={link.path}
          >
            <title>
              {`${messages.funding[link.key]} → ${link.name}: ${formatBudgetAmount(link.value, locale)}`}
            </title>
          </path>
        );
      })}
    </svg>
  );
}
