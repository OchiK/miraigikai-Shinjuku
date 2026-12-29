import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ExternalSourceLink } from "@/features/councilors/server/components/councilor-sources";
import { routes } from "@/lib/routes";
import {
  BUDGET_SESSION_SLUG,
  BUDGET_SOURCES,
  BUDGET_TOTALS,
  EXPENDITURE,
  REVENUE,
} from "../../shared/budget-data";
import { getBudgetMessages } from "../../shared/budget-messages";
import {
  formatBudgetAmount,
  formatBudgetChange,
} from "../../shared/utils/format-budget";
import { BudgetBreakdown } from "./budget-breakdown";
import { BudgetFundingFlow } from "./budget-funding-flow";
import { MyTaxEntryCard } from "./my-tax-entry-card";

type Props = {
  bills: { id: string; name: string }[];
  locale: PublicLocale;
};

const billLinkClassName =
  "flex min-h-11 items-center justify-between gap-3 rounded-xl bg-card px-5 py-3 font-bold text-base text-mirai-text shadow-mirai-sm transition-colors hover:bg-neutral-300 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-mirai-accent-text";

export function BudgetPageContent({ bills, locale }: Props) {
  const messages = getBudgetMessages(locale);
  const stats = [
    {
      label: messages.stats.total,
      value: formatBudgetAmount(BUDGET_TOTALS.current, locale),
    },
    {
      label: messages.stats.previous,
      value: formatBudgetAmount(BUDGET_TOTALS.previous, locale),
    },
    {
      label: messages.stats.change,
      value: formatBudgetChange(BUDGET_TOTALS.change, locale),
    },
  ];
  // 議案を取得できないときは、当初予算を審議した会期の一覧へ送る
  const billLinks =
    bills.length > 0
      ? bills.map((bill) => ({
          href: routes.billDetail(bill.id),
          label: bill.name,
          lang: "ja",
        }))
      : [
          {
            href: routes.sessionBills(BUDGET_SESSION_SLUG),
            label: messages.bills.sessionLink,
            lang: locale,
          },
        ];

  return (
    <div lang={locale} className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <p className="font-display text-mirai-accent-text text-xs tracking-[0.1em]">
          BUDGET · 2026
        </p>
        <h1 className="font-bold font-heading text-3xl text-mirai-text leading-[1.28] md:text-[42px]">
          {messages.heading}
        </h1>
        <p className="max-w-2xl text-base text-mirai-text leading-[1.9]">
          {messages.lead}
        </p>
        {messages.categoryNamesNotice && (
          <p className="max-w-2xl text-mirai-text-muted text-sm leading-[1.9]">
            {messages.categoryNamesNotice}
          </p>
        )}
        <dl className="grid gap-3 md:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-xl bg-card p-5 shadow-mirai-sm"
            >
              <dt className="text-mirai-text-muted text-xs">{stat.label}</dt>
              <dd className="font-bold text-2xl text-mirai-text">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <MyTaxEntryCard locale={locale} />
      <BudgetBreakdown kind="revenue" rows={REVENUE} locale={locale} />
      <BudgetBreakdown kind="spending" rows={EXPENDITURE} locale={locale} />
      <BudgetFundingFlow locale={locale} />

      <section aria-labelledby="budget-bills" className="flex flex-col gap-4">
        <h2
          id="budget-bills"
          className="font-bold font-heading text-2xl text-mirai-text leading-[1.4]"
        >
          {messages.bills.heading}
        </h2>
        <p className="max-w-2xl text-base text-mirai-text leading-[1.9]">
          {messages.bills.body}
        </p>
        <ul className="flex flex-col gap-3">
          {billLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={billLinkClassName}>
                <span lang={link.lang}>{link.label}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0"
                  strokeWidth={2.75}
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="budget-notes"
        className="flex flex-col gap-6 rounded-xl bg-mirai-surface-sunken p-6"
      >
        <div className="flex flex-col gap-2">
          <h2 id="budget-notes" className="font-bold text-base text-mirai-text">
            {messages.notes.heading}
          </h2>
          <ul className="max-w-2xl list-disc space-y-1 pl-5 text-mirai-text-muted text-sm leading-[1.9]">
            {messages.notes.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-bold text-base text-mirai-text">
            {messages.sources.heading}
          </h2>
          <ul>
            {(["page", "details", "budget"] as const).map((key) => (
              <li key={key}>
                <ExternalSourceLink href={BUDGET_SOURCES[key]} locale={locale}>
                  {messages.sources[key]}
                </ExternalSourceLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
