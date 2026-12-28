import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { LegalPageLayout } from "@/components/layouts/legal-page-layout";
import { siteConfig } from "@/config/site.config";
import { getLocale } from "@/features/i18n/server/loaders/get-locale";
import { LegalDocumentContent } from "@/features/legal/server/components/legal-document-content";
import { getPrivacyContent } from "@/features/legal/shared/privacy-data";
import { routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return {
    title:
      locale === "en"
        ? `Privacy Policy | ${siteConfig.english.siteName}`
        : `プライバシーポリシー | ${siteConfig.siteName}`,
    description:
      locale === "en"
        ? `Privacy Policy for ${siteConfig.english.siteName}.`
        : `${siteConfig.siteName}のプライバシーポリシー`,
    alternates: {
      canonical: routes.privacy(),
    },
  };
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const document = getPrivacyContent(locale);

  return (
    <LegalPageLayout
      lang={locale}
      className="bg-transparent pt-24 md:pt-12"
      title={document.title}
      description={document.description}
    >
      <Container className="space-y-8">
        <LegalDocumentContent document={document} />
      </Container>
    </LegalPageLayout>
  );
}
