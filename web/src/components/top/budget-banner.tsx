import type { PublicLocale } from "@mirai-gikai/shared/i18n/locales";
import { ChartNoAxesColumn, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { routes } from "@/lib/routes";

/** トップページの「新宿区の予算」への導線 */
export function BudgetBanner({ locale = "ja" }: { locale?: PublicLocale }) {
  const { budget } = getUiMessages(locale).home;

  return (
    <section
      lang={locale}
      aria-labelledby="budget-banner-title"
      className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-mirai-sm md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div className="flex flex-col gap-2">
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-background px-3 py-1 font-bold text-mirai-accent-text text-xs">
          <ChartNoAxesColumn
            className="size-3.5"
            strokeWidth={2.75}
            aria-hidden="true"
          />
          <span>{budget.badge}</span>
        </p>
        <h2
          id="budget-banner-title"
          className="font-bold text-mirai-text text-xl md:text-2xl"
        >
          {budget.title}
        </h2>
        <p className="max-w-2xl text-base text-mirai-text-secondary leading-relaxed">
          {budget.description}
        </p>
      </div>
      <Button
        asChild
        variant="outline"
        className="min-h-11 self-start px-6 has-[>svg]:px-6 md:self-center"
      >
        <Link href={routes.budget()}>
          <span>{budget.buttonLabel}</span>
          <ChevronRight strokeWidth={2.75} aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
