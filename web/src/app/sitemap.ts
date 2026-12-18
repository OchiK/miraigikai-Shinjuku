import type { MetadataRoute } from "next";
import { getBills } from "@/features/bills/server/loaders/get-bills";
import { getCouncilors } from "@/features/councilors/server/loaders/get-councilors";
import { getAllCouncilSessions } from "@/features/council-sessions/server/loaders/get-all-council-sessions";
import { buildSitemap } from "@/features/seo/shared/utils/sitemap";
import { resolveSiteUrl } from "@/lib/utils/url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveSiteUrl();

  const [bills, councilors, sessions] = await Promise.all([
    getBills(),
    getCouncilors(),
    getAllCouncilSessions(),
  ]);
  return buildSitemap(baseUrl, bills, councilors, sessions, new Date());
}
