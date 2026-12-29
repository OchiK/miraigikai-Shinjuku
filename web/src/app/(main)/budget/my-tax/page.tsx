import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { MyTaxPageContent } from "@/features/budget/server/components/my-tax-page-content";
import { getMyTaxMessages } from "@/features/budget/shared/my-tax-messages";
import { getLocale } from "@/features/i18n/server/loaders/get-locale";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { heading, metaDescription } = getMyTaxMessages(locale);
  const siteName =
    locale === "en" ? siteConfig.english.siteName : siteConfig.siteName;

  return {
    title: `${heading} | ${siteName}`,
    description: metaDescription,
    alternates: { canonical: routes.budgetMyTax() },
  };
}

export default async function MyTaxPage() {
  const locale = await getLocale();

  return (
    <Container className="pt-24 pb-12 md:pt-8">
      <MyTaxPageContent locale={locale} />
    </Container>
  );
}
