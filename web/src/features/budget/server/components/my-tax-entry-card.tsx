import "server-only";

import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { routes } from "@/lib/routes";
import { getMyTaxMessages } from "../../shared/my-tax-messages";

export function MyTaxEntryCard({ locale }: { locale: PublicLocale }) {
  const messages = getMyTaxMessages(locale);

  return (
    <section
      aria-labelledby="budget-my-tax"
      className="space-y-3 rounded-xl bg-card p-5 shadow-mirai-sm md:p-8"
    >
      <h2
        id="budget-my-tax"
        className="font-bold font-heading text-2xl text-mirai-text"
      >
        {messages.heading}
      </h2>
      <p className="max-w-2xl text-base text-mirai-text leading-[1.9]">
        {messages.entryLead}
      </p>
      <Link
        href={routes.budgetMyTax()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-2 font-bold text-mirai-text transition-colors hover:bg-primary-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mirai-accent-text"
      >
        <span>{messages.entryAction}</span>
        <ArrowRight
          aria-hidden="true"
          strokeWidth={2.75}
          className="size-4 shrink-0"
        />
      </Link>
    </section>
  );
}
