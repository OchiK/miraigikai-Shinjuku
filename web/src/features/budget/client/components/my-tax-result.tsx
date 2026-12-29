"use client";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { NO_RUBYFUL_CLASS } from "@/lib/rubyful/should-enable-rubyful";
import {
  BUDGET_SOURCES,
  BUDGET_TOTALS,
  EXPENDITURE,
  EXPENDITURE_PAGE_OFFSETS,
} from "../../shared/budget-data";
import { MY_TAX_CATEGORIES } from "../../shared/my-tax-categories";
import { getMyTaxMessages, MY_TAX_SOURCES } from "../../shared/my-tax-messages";
import { allocateTax } from "../../shared/utils/allocate-tax";
import { formatBudgetShare } from "../../shared/utils/format-budget";

const weights = EXPENDITURE.map(({ number, funding }) => ({
  number,
  weight: funding.general,
}));
const expenditureByNumber = new Map(
  EXPENDITURE.map((row) => [row.number, row])
);
const rankedRows = MY_TAX_CATEGORIES.map((note) => {
  const row = expenditureByNumber.get(note.number);
  if (!row) throw new Error("Missing budget category");
  return { ...note, nameJa: row.name, weight: row.funding.general };
}).sort((a, b) => b.weight - a.weight || a.number - b.number);
const maxWeight = Math.max(...rankedRows.map(({ weight }) => weight));

type Props = {
  estimate: { kind: "example" | "personal"; yen: number } | null;
  dailyLabel: string;
  locale: PublicLocale;
};

export function MyTaxResult({ estimate, dailyLabel, locale }: Props) {
  const messages = getMyTaxMessages(locale);
  const { opensInNewTab } = getUiMessages(locale).factionStances;
  const allocations = estimate ? allocateTax(estimate.yen, weights) : null;
  const sourceLinkClass =
    "inline-flex min-h-11 min-w-11 items-center rounded-md px-2 text-mirai-ai-text text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-mirai-accent-text";

  return (
    // Keep the static text mounted so Rubyful can annotate it once, even when
    // clearing a result and entering a new amount while analysis is in flight.
    <div hidden={!estimate}>
      <section aria-labelledby="my-tax-result" className="flex flex-col gap-7">
        <div className="space-y-3 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8">
          <h2 id="my-tax-result" className="font-bold font-heading text-2xl">
            {messages.resultHeading}
          </h2>
          {estimate ? (
            <p
              className={`${NO_RUBYFUL_CLASS} font-bold text-mirai-accent-text`}
            >
              {estimate.kind === "example"
                ? messages.exampleResult
                : messages.personalResult}
            </p>
          ) : null}
          {estimate ? (
            <dl>
              <dt className="text-mirai-text-muted">{messages.resultLabel}</dt>
              <dd className={NO_RUBYFUL_CLASS}>
                <div className="font-bold text-3xl text-mirai-text tabular-nums md:text-4xl">
                  {messages.yen(estimate.yen)}
                </div>
                <div className="text-mirai-text-muted tabular-nums">
                  {dailyLabel}
                </div>
              </dd>
            </dl>
          ) : null}
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-mirai-ai-bg p-4 text-mirai-ai-text">
          <span className="rounded-full bg-mirai-ai-text px-2 py-0.5 font-bold text-mirai-ai-bg text-xs">
            AI
          </span>
          <p className="text-base leading-[1.9]">{messages.descriptionNote}</p>
        </div>
        {(["service", "reserve"] as const).map((kind) => (
          <section
            key={kind}
            aria-labelledby={`my-tax-${kind}`}
            className="space-y-5 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8"
          >
            <h3
              id={`my-tax-${kind}`}
              className="font-bold font-heading text-xl"
            >
              {kind === "service"
                ? messages.serviceHeading
                : messages.reserveHeading}
            </h3>
            <dl className="space-y-6">
              {rankedRows
                .filter((row) => row.kind === kind)
                .map((row) => (
                  <div key={row.number} className="space-y-2">
                    <dt data-tax-category className="font-bold leading-[1.9]">
                      {locale === "en" ? (
                        <span>
                          {row.name.en} (<span lang="ja">{row.nameJa}</span>)
                        </span>
                      ) : (
                        <span>{row.nameJa}</span>
                      )}
                    </dt>
                    {allocations ? (
                      <dd data-tax-share className={NO_RUBYFUL_CLASS}>
                        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 tabular-nums">
                          <span className="font-bold">
                            {messages.yen(allocations.get(row.number) ?? 0)}
                          </span>
                          <span className="text-mirai-text-muted">
                            {formatBudgetShare(
                              row.weight,
                              BUDGET_TOTALS.funding.general,
                              locale
                            )}
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="h-2 rounded-full bg-mirai-surface-sunken"
                        >
                          <div
                            className="h-full rounded-full bg-terracotta-600"
                            style={{
                              width: `${(row.weight / maxWeight) * 100}%`,
                            }}
                          />
                        </div>
                      </dd>
                    ) : null}
                    <dd className="rounded-md bg-mirai-ai-bg px-3 py-2 text-mirai-ai-text">
                      <p
                        data-tax-description
                        className="text-base leading-[1.9]"
                      >
                        {row.description[locale]}
                      </p>
                      <div
                        className={`${NO_RUBYFUL_CLASS} mt-1 flex flex-wrap items-baseline gap-x-1`}
                      >
                        <span className="text-sm">
                          {row.number === 13
                            ? messages.budgetAmountSourceLabel
                            : messages.descriptionSourceLabel}
                        </span>
                        {row.sourcePages.map((page) => (
                          <a
                            key={page}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${messages.printedPage(page)} ${opensInNewTab}`}
                            className={sourceLinkClass}
                            href={`${BUDGET_SOURCES[row.source]}#page=${page - EXPENDITURE_PAGE_OFFSETS[row.source]}`}
                          >
                            {page}
                          </a>
                        ))}
                      </div>
                      {row.number === 13 ? (
                        <a
                          className={`${NO_RUBYFUL_CLASS} ${sourceLinkClass}`}
                          href={MY_TAX_SOURCES.contingency}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {messages.contingencyDefinition}
                          <span className="sr-only">{opensInNewTab}</span>
                        </a>
                      ) : null}
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
        ))}
        {estimate ? (
          <dl className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-mirai-surface-sunken px-5 py-4">
            <dt className="font-bold">{messages.total}</dt>
            <dd
              className={`${NO_RUBYFUL_CLASS} font-bold text-xl tabular-nums`}
            >
              {messages.yen(estimate.yen)}
            </dd>
          </dl>
        ) : null}
      </section>
    </div>
  );
}
