import { GUIDE_LOCALES } from "@mirai-gikai/shared/i18n/locales";
import type { MetadataRoute } from "next";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { buildGuideLanguageAlternates } from "@/features/guide/shared/utils/guide-alternates";
import { routes } from "@/lib/routes";
import { getSessionBillsPath } from "./session-bills-path";

export function buildSitemap(
  baseUrl: string,
  bills: { id: string; updated_at: string }[],
  councilors: { id: string }[],
  sessions: Pick<CouncilSession, "slug">[],
  now: Date
): MetadataRoute.Sitemap {
  const guideLanguages = buildGuideLanguageAlternates(baseUrl);
  return [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...bills.map((bill) => ({
      url: `${baseUrl}${routes.billDetail(bill.id)}`,
      lastModified: new Date(bill.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}${routes.councilors()}`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...councilors.map((councilor) => ({
      url: `${baseUrl}${routes.councilorDetail(councilor.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: `${baseUrl}${routes.budget()}`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}${routes.budgetMyTax()}`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    ...GUIDE_LOCALES.map((locale) => ({
      url: `${baseUrl}${routes.guide(locale)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: { languages: guideLanguages },
    })),
    ...sessions.flatMap((session) => {
      const path = getSessionBillsPath(session);
      return path ? [{ url: `${baseUrl}${path}` }] : [];
    }),
    ...[routes.faq(), routes.terms(), routes.privacy()].map((path) => ({
      url: `${baseUrl}${path}`,
    })),
  ];
}
