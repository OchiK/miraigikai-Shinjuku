import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { getBillById } from "@/features/bills/server/loaders/get-bill-by-id";
import { BillDetailLayout } from "@/features/bills/server/components/bill-detail/bill-detail-layout";
import { getLocale } from "@/features/i18n/server/loaders/get-locale";
import { getLocalizedBill } from "@/features/i18n/server/loaders/get-localized-bill";
import { siteConfig } from "@/config/site.config";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";
import { JsonLdScript } from "@/features/seo/server/components/json-ld-script";
import { buildBillJsonLd } from "@/features/seo/shared/utils/json-ld";
import { resolveSiteUrl } from "@/lib/utils/url";

interface BillDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: BillDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const [billWithContent, currentDifficulty, locale] = await Promise.all([
    getBillById(id),
    getDifficultyLevel(),
    getLocale(),
  ]);

  if (!billWithContent) {
    return {
      title: locale === "en" ? "Bill not found" : "議案が見つかりません",
    };
  }

  const { bill } =
    locale === "en"
      ? await getLocalizedBill(billWithContent, locale, currentDifficulty)
      : { bill: billWithContent };

  // bill_contentのsummaryがあればそれを使用、なければデフォルト値を使用
  const description =
    bill.bill_content?.summary ||
    (locale === "en" ? "Bill details" : "議案の詳細情報");
  const defaultOgpUrl = new URL("/ogp.jpg", env.webUrl).toString();

  // シェア用OGP画像（share_thumbnail_url > thumbnail_url > デフォルト）
  // ページ表示用のthumbnail_urlとは別に、SNSシェア用の画像を優先
  const shareImageUrl =
    bill.share_thumbnail_url || bill.thumbnail_url || defaultOgpUrl;

  return {
    title:
      locale === "en"
        ? `${bill.name} | ${siteConfig.english.siteName}`
        : bill.name,
    description: description,
    alternates: {
      canonical: routes.billDetail(bill.id),
    },
    openGraph: {
      title: bill.name,
      description: description,
      type: "article",
      publishedTime: bill.published_at ?? undefined,
      modifiedTime: bill.updated_at,
      images: [
        {
          url: shareImageUrl,
          alt:
            locale === "en"
              ? `Open Graph image for ${bill.name}`
              : `${bill.name} のOGPイメージ`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: bill.name,
      description: description,
      images: [shareImageUrl],
    },
  };
}

export default async function BillDetailPage({ params }: BillDetailPageProps) {
  const { id } = await params;
  const [billWithContent, currentDifficulty, locale] = await Promise.all([
    getBillById(id),
    getDifficultyLevel(),
    getLocale(),
  ]);

  if (!billWithContent) {
    notFound();
  }

  const { bill, localization } = await getLocalizedBill(
    billWithContent,
    locale,
    currentDifficulty
  );

  return (
    <>
      <JsonLdScript
        data={buildBillJsonLd(resolveSiteUrl(), bill, localization)}
      />
      <BillDetailLayout
        bill={bill}
        currentDifficulty={currentDifficulty}
        localization={localization}
        locale={locale}
      />
    </>
  );
}
