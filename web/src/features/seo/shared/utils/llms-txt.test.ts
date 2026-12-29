import { GUIDE_LOCALES } from "@mirai-gikai/shared/i18n/locales";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { buildLlmsTxt } from "./llms-txt";

const base = "https://example.org";

describe("llms.txtの生成", () => {
  it("非公式のAI解説であることと正規URLの入口を示す", () => {
    const result = buildLlmsTxt(base, []);
    expect(result).toContain(`# ${siteConfig.siteName}\n`);
    expect(result).toMatch(
      /^> .*非公式.*新宿区・新宿区議会とは関係ありません.*AI.*一次資料は新宿区・新宿区議会が公開する公式資料（PDF等）です。/m
    );
    for (const path of [
      "/",
      "/councilors",
      "/budget",
      "/budget/my-tax",
      "/faq",
      "/terms",
      "/privacy",
      "/sitemap.xml",
      ...GUIDE_LOCALES.map((locale) => `/guide/${locale}`),
    ]) {
      expect(result).toContain(`(${base}${path})`);
    }
    expect(result).not.toContain("## 会期別");
    expect(result).not.toContain("/sessions/");
  });

  it("入力を変更せずリンク可能な会期を新しい順に並べる", () => {
    const sessions = [
      { name: "古い会期", slug: "older", start_date: "2026-01-01" },
      { name: "slugなし", slug: null, start_date: "2026-12-01" },
      { name: "新しい会期", slug: "newer", start_date: "2026-10-01" },
      { name: "空slug", slug: "", start_date: "2026-12-01" },
      { name: "空白slug", slug: "  ", start_date: "2026-12-01" },
    ];
    const result = buildLlmsTxt(base, sessions);
    expect(result).toContain(`[新しい会期](${base}/sessions/newer/bills)`);
    expect(result).toContain(`[古い会期](${base}/sessions/older/bills)`);
    expect(result.indexOf("newer/bills")).toBeLessThan(
      result.indexOf("older/bills")
    );
    expect(result).not.toContain("slugなし");
    expect(result).not.toContain("空slug");
    expect(result).not.toContain("空白slug");
    expect(sessions[0].slug).toBe("older");
  });

  it("すべてのスラッグが未設定なら会期の節を省略する", () => {
    expect(
      buildLlmsTxt(base, [
        { name: "会期", slug: null, start_date: "2026-01-01" },
      ])
    ).toBe(buildLlmsTxt(base, []));
  });
});
