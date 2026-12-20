import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { getUiMessages } from "@/features/i18n/shared/ui-messages";
import { getPrimaryLinks } from "./footer.config";

describe("getPrimaryLinks", () => {
  it.each([
    "ja",
    "en",
  ] as const)("%s 表示で全国のみらい議会マップのリンクを含める", (locale) => {
    const { footer } = getUiMessages(locale);
    const links = getPrimaryLinks(footer);
    const mapLink = links.find((link) => link.label === footer.miraiMap);

    expect(mapLink).toEqual({
      label: footer.miraiMap,
      href: siteConfig.externalLinks.miraiGikaiMap,
      external: true,
      ariaLabel: footer.miraiMapAriaLabel,
    });
    expect(mapLink?.ariaLabel).toContain(mapLink?.label);
  });

  it.each([
    "ja",
    "en",
  ] as const)("%s 表示で URL が空文字列ならリンクを含めない", (locale) => {
    const { footer } = getUiMessages(locale);
    const links = getPrimaryLinks(footer, "");

    expect(links.some((link) => link.label === footer.miraiMap)).toBe(false);
    expect(links[0]).toEqual({ label: footer.top, href: "/" });
  });
});
