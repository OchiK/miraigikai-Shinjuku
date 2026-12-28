import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import {
  Caprasimo,
  Figtree,
  Zen_Kaku_Gothic_New,
  Zen_Maru_Gothic,
} from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import type { ReactNode } from "react";
import { buildRootMetadata } from "@/features/seo/shared/utils/root-metadata";
import { resolveSiteUrl } from "@/lib/utils/url";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

// 和文書体は約120個の unicode-range に分割される。preload すると全分割を
// 読み込んでしまうため無効にし、画面に出る文字の分だけを取得させる
const zenKaku = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku-gothic-new",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

const zenMaru = Zen_Maru_Gothic({
  variable: "--font-zen-maru-gothic",
  subsets: ["latin"],
  weight: ["700"], // 見出し専用
  preload: false,
});

const caprasimo = Caprasimo({
  variable: "--font-caprasimo",
  subsets: ["latin"],
  weight: ["400"],
});

export function generateMetadata(): Metadata {
  return buildRootMetadata({
    siteUrl: resolveSiteUrl(),
    nodeEnv: process.env.NODE_ENV,
    vercelTargetEnv: process.env.VERCEL_TARGET_ENV,
  });
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c67139",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${figtree.variable} ${zenKaku.variable} ${zenMaru.variable} ${caprasimo.variable} font-sans antialiased`}
      >
        <NextTopLoader showSpinner={false} color="var(--primary)" />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
