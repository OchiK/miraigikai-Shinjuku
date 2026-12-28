import { headers } from "next/headers";

export function buildOriginUrl(
  host: string | null,
  proto: string | null
): string {
  return `${proto ?? "https"}://${host}`;
}

export async function getOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return buildOriginUrl(host, proto);
}

function parseHttpUrl(rawUrl: string | undefined): URL | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isLocalhostHostname(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

/**
 * サイトの正規ベースURLを解決する。
 * NEXT_PUBLIC_WEB_URL が本番ドメインとして設定されていればそれを最優先し、
 * 未設定・不正値または localhost の場合は Vercel の各種環境変数をフォールバックとして使用する。
 */
export function resolveSiteUrl(options?: {
  webUrl?: string;
  vercelProjectProductionUrl?: string;
  vercelUrl?: string;
}): string {
  const webUrl = options?.webUrl ?? process.env.NEXT_PUBLIC_WEB_URL;
  const parsedWebUrl = parseHttpUrl(webUrl);
  if (webUrl && parsedWebUrl && !isLocalhostHostname(parsedWebUrl.hostname)) {
    return webUrl.replace(/\/+$/, "");
  }

  const vercelProd =
    options?.vercelProjectProductionUrl ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) {
    return `https://${vercelProd.replace(/\/+$/, "")}`;
  }

  const vercelUrl = options?.vercelUrl ?? process.env.VERCEL_URL;
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/\/+$/, "")}`;
  }

  return ((parsedWebUrl && webUrl) || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}
