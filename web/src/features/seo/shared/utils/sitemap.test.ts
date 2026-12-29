import { GUIDE_LOCALES } from "@mirai-gikai/shared/i18n/locales";
import { describe, expect, it } from "vitest";
import { buildSitemap } from "./sitemap";

describe("サイトマップの生成", () => {
  it("既存のメタデータを保持して会期・規約・FAQページを追加する", () => {
    const base = "https://example.org";
    const updated = "2026-10-01T00:00:00Z";
    const now = new Date("2026-12-18T00:00:00Z");
    const result = buildSitemap(
      base,
      [{ id: "bill-1", updated_at: updated }],
      [{ id: "member-1" }],
      [{ slug: "r8-3" }, { slug: null }, { slug: "" }, { slug: "  " }],
      now
    );
    const urls = result.map((entry) => entry.url);
    expect(result[0]).toEqual({
      url: base,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    });
    expect(result[1]).toEqual({
      url: `${base}/bills/bill-1`,
      lastModified: new Date(updated),
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const path of [
      "/bills/bill-1",
      "/councilors",
      "/councilors/member-1",
      "/sessions/r8-3/bills",
      "/budget",
      "/budget/my-tax",
      "/faq",
      "/terms",
      "/privacy",
      ...GUIDE_LOCALES.map((locale) => `/guide/${locale}`),
    ]) {
      expect(urls).toContain(`${base}${path}`);
    }
    expect(urls.filter((url) => url.includes("/sessions/"))).toEqual([
      `${base}/sessions/r8-3/bills`,
    ]);
    for (const locale of GUIDE_LOCALES) {
      expect(
        result.find((entry) => entry.url === `${base}/guide/${locale}`)
          ?.alternates?.languages
      ).toMatchObject(
        Object.fromEntries(
          GUIDE_LOCALES.map((language) => [
            language,
            `${base}/guide/${language}`,
          ])
        )
      );
    }
  });
});
