import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ExternalSourceLink } from "@/features/councilors/server/components/councilor-sources";
import { routes } from "@/lib/routes";
import { MyTaxSimulator } from "../../client/components/my-tax-simulator";
import {
  BUDGET_SOURCES,
  BUDGET_TOTALS,
  RESIDENT_TAX_REVENUE,
} from "../../shared/budget-data";
import { getMyTaxMessages, MY_TAX_SOURCES } from "../../shared/my-tax-messages";
import { formatBudgetShare } from "../../shared/utils/format-budget";

const backClassName =
  "inline-flex min-h-11 w-fit items-center gap-2 rounded-full font-bold text-mirai-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-mirai-accent-text";
const sources = {
  page: BUDGET_SOURCES.page,
  details: BUDGET_SOURCES.details,
  expenditureFirst: BUDGET_SOURCES.expenditureFirst,
  expenditureSecond: BUDGET_SOURCES.expenditureSecond,
  taxNotice: MY_TAX_SOURCES.taxNotice,
  taxGuide: MY_TAX_SOURCES.taxGuide,
  generalFunds: MY_TAX_SOURCES.generalFunds,
  contingency: MY_TAX_SOURCES.contingency,
};

export function MyTaxPageContent({ locale }: { locale: PublicLocale }) {
  const messages = getMyTaxMessages(locale);
  const share = formatBudgetShare(
    RESIDENT_TAX_REVENUE,
    BUDGET_TOTALS.funding.general,
    locale
  );

  return (
    <div lang={locale} className="flex flex-col gap-9 text-mirai-text">
      <header className="flex flex-col gap-3">
        <Link href={routes.budget()} className={backClassName}>
          <ArrowLeft
            aria-hidden="true"
            strokeWidth={2.75}
            className="size-4 shrink-0"
          />
          <span>{messages.back}</span>
        </Link>
        <h1 className="font-bold font-heading text-3xl leading-[1.28] md:text-[42px]">
          {messages.heading}
        </h1>
        <p className="text-base leading-[1.9]">{messages.lead}</p>
      </header>
      <MyTaxSimulator locale={locale} />
      <section
        aria-labelledby="my-tax-method"
        className="space-y-3 rounded-xl bg-mirai-surface-sunken p-5 md:p-8"
      >
        <h2 id="my-tax-method" className="font-bold font-heading text-2xl">
          {messages.methodHeading}
        </h2>
        <p className="text-base leading-[1.9]">{messages.methodPool(share)}</p>
        <p className="text-base leading-[1.9]">{messages.methodAllocation}</p>
        <ExternalSourceLink
          href={`${BUDGET_SOURCES.details}#page=5`}
          locale={locale}
        >
          {messages.methodAllocationSource}
        </ExternalSourceLink>
        <p className="text-base leading-[1.9]">{messages.methodScope}</p>
      </section>
      <section aria-labelledby="my-tax-sources" className="space-y-3">
        <h2 id="my-tax-sources" className="font-bold font-heading text-2xl">
          {messages.sourcesHeading}
        </h2>
        <ul>
          {(Object.keys(sources) as (keyof typeof sources)[]).map((key) => (
            <li key={key}>
              <ExternalSourceLink href={sources[key]} locale={locale}>
                {messages.sourceLabels[key]}
              </ExternalSourceLink>
            </li>
          ))}
        </ul>
      </section>
      <Link href={routes.budget()} className={backClassName}>
        <ArrowLeft
          aria-hidden="true"
          strokeWidth={2.75}
          className="size-4 shrink-0"
        />
        <span>{messages.back}</span>
      </Link>
    </div>
  );
}
