import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "@/lib/utils/url";
import { buildRootMetadata } from "./root-metadata";

describe("buildRootMetadata", () => {
  it("NEXT_PUBLIC_WEB_URL 未設定でも Vercel 本番URLを metadataBase に設定する", () => {
    const siteUrl = resolveSiteUrl({
      webUrl: "",
      vercelProjectProductionUrl: "miraigikai-shinjuku-web.vercel.app",
    });
    const metadata = buildRootMetadata({
      siteUrl,
      nodeEnv: "production",
    });

    expect(metadata.metadataBase?.toString()).toBe(
      "https://miraigikai-shinjuku-web.vercel.app/"
    );
    expect(
      new URL(
        "/bills/073006d7-153a-46f3-b9a2-33a9f6698df8",
        metadata.metadataBase ?? undefined
      ).toString()
    ).toBe(
      "https://miraigikai-shinjuku-web.vercel.app/bills/073006d7-153a-46f3-b9a2-33a9f6698df8"
    );
  });

  it("本番・staging・開発環境に応じたアイコンを返す", () => {
    const prod = buildRootMetadata({
      siteUrl: "https://miraigikai-shinjuku-web.vercel.app",
      nodeEnv: "production",
    });
    const staging = buildRootMetadata({
      siteUrl: "https://staging.example.com",
      nodeEnv: "production",
      vercelTargetEnv: "staging",
    });
    const dev = buildRootMetadata({
      siteUrl: "http://localhost:3002",
      nodeEnv: "development",
    });

    expect(prod.icons).toEqual({
      icon: "/icons/pwa/icon_android_192.png",
      apple: "/icons/pwa/icon_ios.png",
    });
    expect(staging.icons).toEqual({
      icon: "/icons/pwa/icon_staging_192.png",
      apple: "/icons/pwa/icon_staging_ios.png",
    });
    expect(dev.icons).toEqual({
      icon: "/icons/pwa/icon_dev_192_v3.png",
      apple: "/icons/pwa/icon_ios.png",
    });
  });
});
