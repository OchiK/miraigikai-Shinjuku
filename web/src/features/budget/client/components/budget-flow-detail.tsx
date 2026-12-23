"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { cn } from "@/lib/utils";
import type { BudgetMessages } from "../../shared/budget-messages";
import type { FundingLink } from "../../shared/utils/build-funding-flow";
import {
  formatBudgetAmount,
  formatBudgetShare,
} from "../../shared/utils/format-budget";
import type { FlowSelection } from "../../shared/utils/select-flow-links";
import { FUNDING_COLORS } from "../utils/funding-colors";

type Props = {
  selection: FlowSelection;
  /** 選んだ項目につながる帯 */
  links: readonly FundingLink[];
  messages: BudgetMessages["flow"];
  locale: PublicLocale;
  /** 予算の総額（千円） */
  total: number;
};

/** 選んだ財源・使い道の金額と内訳 */
export function BudgetFlowDetail({
  selection,
  links,
  messages,
  locale,
  total,
}: Props) {
  const amount = links.reduce((sum, link) => sum + link.value, 0);
  const isFunding = selection.side === "funding";

  return (
    <div className="text-mirai-text text-sm leading-normal">
      <p className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 pr-10 font-bold">
        <span lang={isFunding ? undefined : "ja"}>
          {isFunding ? messages.funding[selection.id] : selection.id}
        </span>
        <span className="tabular-nums">
          {formatBudgetAmount(amount, locale)}
        </span>
      </p>
      {isFunding ? (
        <>
          <p>
            {messages.shareOfTotal} {formatBudgetShare(amount, total, locale)}
          </p>
          <p className="text-mirai-text-muted text-xs">
            {messages.selectedFundingNote}
          </p>
        </>
      ) : (
        <ul>
          {links.map((link) => (
            <li key={link.key} className="flex items-center gap-1.5 md:gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "size-3 shrink-0 rounded-full",
                  FUNDING_COLORS[link.key].bar
                )}
              />
              <span className="flex-1">{messages.funding[link.key]}</span>
              <span className="whitespace-nowrap tabular-nums">
                {formatBudgetAmount(link.value, locale)}
              </span>
              <span className="min-w-11 whitespace-nowrap text-right tabular-nums">
                {formatBudgetShare(link.value, amount, locale)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
