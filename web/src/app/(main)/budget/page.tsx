import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { BudgetPageContent } from "@/features/budget/server/components/budget-page-content";
import { getBudgetBills } from "@/features/budget/server/loaders/get-budget-bills";
import { getBudgetMessages } from "@/features/budget/shared/budget-messages";
import { getLocale } from "@/features/i18n/server/loaders/get-locale";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { metaTitle, metaDescription } = getBudgetMessages(locale);
  const siteName =
    locale === "en" ? siteConfig.english.siteName : siteConfig.siteName;

  return {
    title: `${metaTitle} | ${siteName}`,
    description: metaDescription,
    alternates: { canonical: routes.budget() },
  };
}

export default async function BudgetPage() {
  const [bills, locale] = await Promise.all([getBudgetBills(), getLocale()]);

  return (
    <Container className="pt-24 pb-12 md:pt-8 pc:max-w-none">
      <BudgetPageContent bills={bills} locale={locale} />
    </Container>
  );
}
