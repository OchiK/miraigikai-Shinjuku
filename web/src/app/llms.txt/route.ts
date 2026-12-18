import { buildLlmsTxt } from "@/features/seo/shared/utils/llms-txt";
import { resolveSiteUrl } from "@/lib/utils/url";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.VERCEL_TARGET_ENV === "staging") {
    return new Response(null, { status: 404 });
  }
  const { getAllCouncilSessions } = await import(
    "@/features/council-sessions/server/loaders/get-all-council-sessions"
  );
  const sessions = await getAllCouncilSessions();
  return new Response(buildLlmsTxt(resolveSiteUrl(), sessions), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
