import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { cn } from "@/lib/utils";
import { BUDGET_TOTALS } from "../../shared/budget-data";
import { getBudgetMessages } from "../../shared/budget-messages";
import type { BudgetCategory } from "../../shared/types";
import {
  formatBudgetAmount,
  formatBudgetChange,
  formatBudgetShare,
} from "../../shared/utils/format-budget";
import { BudgetTable } from "./budget-table";

type Props = {
  kind: "revenue" | "spending";
  rows: readonly BudgetCategory[];
  locale: PublicLocale;
};

/** 款ごとの金額を横棒で示す。金額・割合・前年度との差は必ず文字でも出す */
export function BudgetBreakdown({ kind, rows, locale }: Props) {
  const messages = getBudgetMessages(locale);
  const { heading, body } = messages[kind];
  // 本年度に予算が無い項目（環境性能割交付金）は表にだけ載せる
  const bars = rows
    .filter((row) => row.current > 0)
    .sort((a, b) => b.current - a.current);
  const max = Math.max(...bars.map((row) => row.current));

  return (
    <section
      aria-labelledby={`budget-${kind}`}
      className="flex flex-col gap-6 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8"
    >
      <header className="flex flex-col gap-2">
        <h2
          id={`budget-${kind}`}
          className="font-bold font-heading text-2xl text-mirai-text leading-[1.4]"
        >
          {heading}
        </h2>
        <p className="max-w-2xl text-base text-mirai-text leading-[1.9]">
          {body}
        </p>
      </header>
      <ul className="flex flex-col gap-4">
        {bars.map((row) => (
          <li key={row.name} className="flex flex-col gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span lang="ja" className="font-bold text-base text-mirai-text">
                {row.name}
              </span>
              <span className="text-base text-mirai-text tabular-nums">
                <span className="font-bold">
                  {formatBudgetAmount(row.current, locale)}
                </span>{" "}
                <span className="text-mirai-text-muted text-sm">
                  {formatBudgetShare(
                    row.current,
                    BUDGET_TOTALS.current,
                    locale
                  )}
                </span>
              </span>
            </div>
            <div
              aria-hidden="true"
              className="h-3 rounded-full bg-mirai-surface-sunken"
            >
              <div
                className={cn(
                  "h-full min-w-1 rounded-full",
                  kind === "revenue" ? "bg-sage-600" : "bg-terracotta-600"
                )}
                style={{ width: `${(row.current / max) * 100}%` }}
              />
            </div>
            <span className="text-mirai-text-muted text-xs tabular-nums">
              {messages.versusPrevious(
                formatBudgetChange(row.current - row.previous, locale)
              )}
            </span>
          </li>
        ))}
      </ul>
      <BudgetTable
        summary={messages.table.show(heading)}
        unit={messages.table.unit}
        columns={[
          messages.table.category,
          messages.table.current,
          messages.table.previous,
          messages.table.change,
        ]}
        rows={rows.map((row) => ({
          // 本年度の款に無い項目は、予算書と同じく括弧で示す
          name: row.number === null ? `（${row.name}）` : row.name,
          values: [row.current, row.previous, row.current - row.previous],
        }))}
        total={{
          name: messages.table.total,
          values: [
            BUDGET_TOTALS.current,
            BUDGET_TOTALS.previous,
            BUDGET_TOTALS.change,
          ],
        }}
      />
    </section>
  );
}
