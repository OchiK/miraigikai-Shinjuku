import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { BUDGET_TOTALS, EXPENDITURE } from "../../shared/budget-data";
import { getBudgetMessages } from "../../shared/budget-messages";
import { FUNDING_KEYS, type FundingKey } from "../../shared/types";
import { buildFundingFlow } from "../../shared/utils/build-funding-flow";
import { formatBudgetAmount } from "../../shared/utils/format-budget";
import { BudgetTable } from "./budget-table";

/**
 * 上下に隣り合う帯がP型・D型色覚でも見分けられる順（隣接 ΔE 15 以上）。
 * 区分名を必ず添え、色だけで区別しない。
 */
const COLORS: Record<FundingKey, { node: string; link: string }> = {
  general: { node: "bg-terracotta-500", link: "fill-terracotta-500" },
  grants: { node: "bg-sage-700", link: "fill-sage-700" },
  other: { node: "bg-terracotta-400", link: "fill-terracotta-400" },
  bonds: { node: "bg-sage-600", link: "fill-sage-600" },
};

export function BudgetFundingFlow({ locale }: { locale: PublicLocale }) {
  const messages = getBudgetMessages(locale);
  const { flow } = messages;
  const { height, funding, spending, links } = buildFundingFlow(EXPENDITURE);

  return (
    <section
      aria-labelledby="budget-flow"
      className="flex flex-col gap-6 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8"
    >
      <header className="flex flex-col gap-2">
        <h2
          id="budget-flow"
          className="font-bold font-heading text-2xl text-mirai-text leading-[1.4]"
        >
          {flow.heading}
        </h2>
        <p className="text-base text-mirai-text leading-[1.9]">{flow.body}</p>
      </header>

      {/* ルビが付くとラベルの高さが変わり、帯とずれるため対象から外す */}
      <div role="img" aria-label={flow.chartLabel} className="no-rubyful">
        <div className="flex justify-between pb-3 font-bold text-mirai-text-muted text-xs">
          <span>{flow.from}</span>
          <span>{flow.to}</span>
        </div>
        <div className="flex gap-2" style={{ height }}>
          <div className="relative w-20 shrink-0 md:w-36">
            {funding.map((node) => (
              <div
                key={node.key}
                className="-translate-y-1/2 absolute inset-x-0 text-right text-mirai-text text-xs leading-tight md:text-sm"
                style={{ top: node.y + node.height / 2 }}
              >
                <span className="block font-bold">
                  {flow.funding[node.key]}
                </span>
                <span className="block text-mirai-text-secondary tabular-nums">
                  {formatBudgetAmount(node.value, locale)}
                </span>
              </div>
            ))}
          </div>
          <div className="relative w-2 shrink-0">
            {funding.map((node) => (
              <div
                key={node.key}
                className={`absolute inset-x-0 min-h-0.5 rounded-sm ${COLORS[node.key].node}`}
                style={{ top: node.y, height: node.height }}
              />
            ))}
          </div>
          <svg
            aria-hidden="true"
            className="h-full min-w-0 flex-1"
            preserveAspectRatio="none"
            viewBox={`0 0 100 ${height}`}
          >
            {links.map((link) => (
              <path
                key={`${link.key}-${link.name}`}
                className={`${COLORS[link.key].link} opacity-75 transition-opacity hover:opacity-100`}
                d={link.path}
              >
                <title>
                  {`${flow.funding[link.key]} → ${link.name}: ${formatBudgetAmount(link.value, locale)}`}
                </title>
              </path>
            ))}
          </svg>
          <div className="relative w-2 shrink-0">
            {spending.map((node) => (
              <div
                key={node.name}
                className="absolute inset-x-0 min-h-0.5 rounded-sm bg-neutral-800"
                style={{ top: node.y, height: node.height }}
              />
            ))}
          </div>
          <div className="relative w-24 shrink-0 md:w-52">
            {spending.map((node) => (
              <div
                key={node.name}
                className="-translate-y-1/2 absolute inset-x-0 flex flex-col text-mirai-text text-xs leading-tight md:flex-row md:justify-between md:gap-2 md:text-sm"
                style={{ top: node.y + node.height / 2 }}
              >
                <span lang="ja" className="whitespace-nowrap font-bold">
                  {node.name}
                </span>
                <span className="whitespace-nowrap text-mirai-text-secondary tabular-nums">
                  {formatBudgetAmount(node.value, locale)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-mirai-text-muted text-sm leading-[1.9]">
        {flow.limit}
      </p>
      <BudgetTable
        summary={messages.table.show(flow.heading)}
        unit={messages.table.unit}
        columns={[
          messages.table.category,
          ...FUNDING_KEYS.map((key) => flow.funding[key]),
          messages.table.total,
        ]}
        rows={EXPENDITURE.map((row) => ({
          name: row.name,
          values: [...FUNDING_KEYS.map((key) => row.funding[key]), row.current],
        }))}
        total={{
          name: messages.table.total,
          values: [
            ...FUNDING_KEYS.map((key) => BUDGET_TOTALS.funding[key]),
            BUDGET_TOTALS.current,
          ],
        }}
      />
    </section>
  );
}
