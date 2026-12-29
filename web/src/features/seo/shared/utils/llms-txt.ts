import { GUIDE_LOCALES } from "@mirai-gikai/shared/i18n/locales";
import { siteConfig } from "@/config/site.config";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { routes } from "@/lib/routes";
import { getSessionBillsPath } from "./session-bills-path";

export function buildLlmsTxt(
  baseUrl: string,
  sessions: Pick<CouncilSession, "name" | "slug" | "start_date">[]
): string {
  const link = (name: string, path: string) => `- [${name}](${baseUrl}${path})`;
  const sessionLinks = [...sessions]
    .sort((a, b) => b.start_date.localeCompare(a.start_date))
    .flatMap((session) => {
      const path = getSessionBillsPath(session);
      return path ? [link(session.name, path)] : [];
    });
  return [
    `# ${siteConfig.siteName}`,
    "",
    "> 新宿区民が運営する非公式サイトです。新宿区・新宿区議会とは関係ありません。AIが生成した議案解説を掲載しています。一次資料は新宿区・新宿区議会が公開する公式資料（PDF等）です。各議案ページの出典から原文を確認できます。",
    "",
    "## 主な入口",
    link("ホーム", routes.home()),
    link("議員一覧", routes.councilors()),
    link("新宿区の予算（令和8年度当初予算）", routes.budget()),
    link(
      "わたしの税金（特別区民税の使い道を当初予算から試算）",
      routes.budgetMyTax()
    ),
    link("よくある質問", routes.faq()),
    "",
    "## 多言語の案内",
    ...GUIDE_LOCALES.map((locale) => link(locale, routes.guide(locale))),
    ...(sessionLinks.length > 0
      ? ["", "## 会期別の議案一覧（新しい順）", ...sessionLinks]
      : []),
    "",
    "## サイト情報",
    link("利用規約", routes.terms()),
    link("プライバシーポリシー", routes.privacy()),
    `${link("サイトマップ", "/sitemap.xml")}：すべての議案ページを掲載しています。`,
    "",
  ].join("\n");
}
