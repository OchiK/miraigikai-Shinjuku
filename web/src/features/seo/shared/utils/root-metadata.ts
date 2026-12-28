import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";

interface BuildRootMetadataOptions {
  siteUrl: string;
  nodeEnv?: string;
  vercelTargetEnv?: string;
}

const OG_IMAGE = {
  url: "/ogp.jpg",
  width: 1200,
  height: 630,
  alt: `${siteConfig.siteName}のOGPイメージ`,
};

function resolvePwaIconPath(isDev: boolean, isStaging: boolean): string {
  if (isDev) return "/icons/pwa/icon_dev_192_v3.png";
  if (isStaging) return "/icons/pwa/icon_staging_192.png";
  return "/icons/pwa/icon_android_192.png";
}

export function buildRootMetadata({
  siteUrl,
  nodeEnv,
  vercelTargetEnv,
}: BuildRootMetadataOptions): Metadata {
  const isDev = nodeEnv === "development";
  const isStaging = vercelTargetEnv === "staging";

  return {
    metadataBase: new URL(siteUrl),
    title: siteConfig.siteName,
    description: siteConfig.siteDescription,
    keywords: [...siteConfig.keywords],
    verification: {
      google: "ZWBAdiv-s3vO9lgW4elAD490nEeuwrwbYZvV9MrDOwY",
    },
    icons: {
      icon: resolvePwaIconPath(isDev, isStaging),
      apple: isStaging
        ? "/icons/pwa/icon_staging_ios.png"
        : "/icons/pwa/icon_ios.png",
    },
    manifest: "/manifest.json",
    openGraph: {
      title: siteConfig.siteName,
      description: siteConfig.siteDescription,
      images: [OG_IMAGE],
      siteName: siteConfig.siteName,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.siteName,
      description: siteConfig.siteDescription,
      images: [OG_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}
