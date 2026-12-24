import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { BudgetFlowChart } from "../../client/components/budget-flow-chart";
import { BUDGET_TOTALS, EXPENDITURE } from "../../shared/budget-data";
import { getBudgetMessages } from "../../shared/budget-messages";
import { FUNDING_KEYS } from "../../shared/types";
import { buildFundingFlow } from "../../shared/utils/build-funding-flow";
import { BudgetTable } from "./budget-table";

export function BudgetFundingFlow({ locale }: { locale: PublicLocale }) {
  const messages = getBudgetMessages(locale);
  const { flow } = messages;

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
        <p className="max-w-2xl text-base text-mirai-text leading-[1.9]">
          {flow.body}
        </p>
      </header>

      <BudgetFlowChart
        flow={buildFundingFlow(EXPENDITURE)}
        messages={flow}
        locale={locale}
      />

      <p className="max-w-2xl text-mirai-text-muted text-sm leading-[1.9]">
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
